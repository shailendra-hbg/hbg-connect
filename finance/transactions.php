<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list transactions">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-exchange-alt"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Transactions</h6>
                            <div class="client-meta"> The financial side of every complete: client billable and supplier payable flags, CPIs, revenue, cost, margin, adjustments and where each one stands in reconciliation, invoicing and payment. </div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap mt-2">
                        <button id="exportTxn" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="finance-dashboard.php" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-chart-pie"></i> Finance Dashboard
                        </a>
                        <a href="reconciliation.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-balance-scale"></i> Reconciliation
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY (follows the filters) -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Transactions </div>
                            <div class="summary-value" id="sumCount"> 0 </div>
                            <div class="summary-change" id="sumCountSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-receipt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Revenue </div>
                            <div class="summary-value" id="sumRevenue"> $0 </div>
                            <div class="summary-change" id="sumRevenueSub"></div>
                            <div class="summary-icon green"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Supplier Cost </div>
                            <div class="summary-value" id="sumCost"> $0 </div>
                            <div class="summary-change" id="sumCostSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-truck-loading"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Gross Margin </div>
                            <div class="summary-value" id="sumMargin"> $0 </div>
                            <div class="summary-change" id="sumMarginSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Financial Transactions</h3>
                            <div class="section-subtitle" id="txnSub"> One row per complete. Revenue counts once the client approves; pending completes show their expected value. </div>
                        </div>
                    </div>
                    <div class="btn-group range-switch" role="group" id="reconSwitch">
                        <button type="button" class="btn btn-light-custom btn-sm active" data-recon="">All</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-recon="open">Not Reconciled</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-recon="adjusted">Adjusted</button>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="txnSearch" class="form-control" placeholder="FT or TXN ID, survey, respondent...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="periodFilter" class="custom-select"></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="reviewFilter" class="custom-select">
                                <option value=""> Any Client Review </option>
                                <option>Approved</option>
                                <option>Pending</option>
                                <option>Rejected</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-4">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="txnTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Transaction</th>
                                <th>Survey and Supplier</th>
                                <th>Client Review</th>
                                <th class="num">Revenue</th>
                                <th class="num">Cost</th>
                                <th class="num">Margin</th>
                                <th>Reconciliation</th>
                                <th>Invoice and Payment</th>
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
        TRANSACTION DETAIL MODAL
    ========================================================= -->
    <div class="modal fade" id="txnModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="txnTitle">Transaction</h5>
                        <small class="text-muted" id="txnModalSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="txnGrid"></div>
                    <div class="row">
                        <div class="col-md-6 mb-3 mb-md-0">
                            <div class="section-subtitle font-weight-bold mb-2">Money</div>
                            <table class="money-split" id="txnMoney"></table>
                        </div>
                        <div class="col-md-6">
                            <div class="section-subtitle font-weight-bold mb-2">Timeline</div>
                            <ul class="txn-timeline" id="txnTimeline"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a href="#" class="btn btn-light-custom btn-sm mr-auto" id="txnRecon"><i class="fas fa-balance-scale"></i> Open Reconciliation</a>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="txnAdjust"> Add Adjustment </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ADJUSTMENT MODAL
    ========================================================= -->
    <div class="modal fade" id="adjModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Add Adjustment</h5>
                        <small class="text-muted" id="adjSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-row">
                        <div class="form-group col-md-6">
                            <label for="adjSide">Adjust</label>
                            <select id="adjSide" class="custom-select">
                                <option value="rev">Client revenue</option>
                                <option value="cost">Supplier cost</option>
                            </select>
                            <div class="invalid-feedback" id="adjSideError"></div>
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
                    <div id="adjPreview" class="small mb-3"></div>
                    <div class="form-group mb-0">
                        <label for="adjReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="adjReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="adjOk"> Save Adjustment </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — the completes behind the survey list, split by supplier as on Supplier Allocation,
            with the reconciliation records shown on the Finance Dashboard
            In production: GET /api/finance/transactions?period=&client=&supplier=&review=&recon= (server-side paging)
            ===================================================== */
            var TODAY = '2026-10-19', NOW_HOUR = 14, USER = 'You';
            /* [name, client, country, client CPI, completes, devices, status, start, end, LOI minutes] */
            var BASICS = {
                'SUR-000001': ['New Car Purchase Intent 2026', 'Cint', 'US', 3.25, 412, 'DMT', 'Live', '2026-10-02', '2026-10-31', 12],
                'SUR-000002': ['New Car Purchase Intent 2026 (CA)', 'Cint', 'CA', 3.60, 88, 'DM', 'Live', '2026-10-05', '2026-10-31', 12],
                'SUR-000003': ['Cloud Security Buyers (B2B)', 'Dynata', 'UK', 14.50, 143, 'D', 'Live', '2026-09-28', '2026-10-25', 20],
                'SUR-000004': ['Cloud Security Buyers (B2B) DE', 'Dynata', 'DE', 16.00, 37, 'D', 'Paused', '2026-09-28', '2026-10-25', 20],
                'SUR-000005': ['Snack Brand Health Wave 7', 'Toluna', 'IN', 1.10, 1000, 'DMT', 'Reconciliation', '2026-09-01', '2026-09-30', 15],
                'SUR-000006': ['Snack Brand Health Wave 7 (EN)', 'Toluna', 'IN', 1.10, 600, 'DMT', 'Closed', '2026-09-01', '2026-09-30', 15],
                'SUR-000008': ['Video Streaming Subscriptions', 'PureSpectrum', 'AU', 2.40, 221, 'DMT', 'Live', '2026-10-08', '2026-11-08', 10],
                'SUR-000012': ['Gen Z Apparel Shopping', 'Cint', 'US', 2.10, 800, 'MT', 'Archived', '2026-07-01', '2026-07-31', 8],
                'SUR-000013': ['Smart Speaker Ownership', 'Dynata', 'US', 2.75, 198, 'DMT', 'Live', '2026-10-10', '2026-11-10', 11],
                'SUR-000014': ['Smart Speaker Ownership (MX)', 'Dynata', 'MX', 1.85, 46, 'DM', 'Live', '2026-10-10', '2026-11-10', 11],
                'SUR-000015': ['Holiday Travel Plans 2026', 'Toluna', 'UK', 1.95, 500, 'DMT', 'Closed', '2026-09-15', '2026-10-15', 14],
                'SUR-000016': ['Type 2 Diabetes Patient Journey', 'Ipsos', 'DE', 22.00, 54, 'DM', 'Live', '2026-10-06', '2026-11-15', 22],
                'SUR-000018': ['SMB Owners: Payroll Tools (B2B)', 'Kantar', 'IN', 9.50, 150, 'D', 'Reconciliation', '2026-09-10', '2026-10-10', 16]
            };
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', status: 'Active', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'FR', 'MX'], devices: 'DMT', quality: 92, fraud: 1.2, rej: 2.4 },
                'SUP-000002': { name: 'Insight Supply Ltd.', status: 'Active', markets: ['US', 'CA', 'UK', 'DE', 'IN', 'SG', 'JP'], devices: 'DMT', quality: 88, fraud: 1.8, rej: 3.0 },
                'SUP-000003': { name: 'Audience Hub', status: 'Active', markets: ['US', 'UK', 'AU', 'JP', 'SG'], devices: 'DMT', quality: 81, fraud: 2.6, rej: 4.6 },
                'SUP-000004': { name: 'Research Panel Co.', status: 'Active', markets: ['US', 'CA', 'FR', 'DE', 'MX'], devices: 'DM', quality: 85, fraud: 2.0, rej: 3.6 },
                'SUP-000005': { name: 'Mobile Pulse', status: 'Active', markets: ['US', 'IN', 'SG'], devices: 'M', quality: 64, fraud: 6.8, rej: 9.0 },
                'SUP-000006': { name: 'B2B Voices', status: 'Active', markets: ['US', 'UK', 'DE'], devices: 'D', quality: 90, fraud: 1.0, rej: 2.0 },
                'SUP-000007': { name: 'HBG Owned Panel', status: 'Active', markets: ['US', 'UK', 'IN', 'AU'], devices: 'DMT', quality: 94, fraud: 0.6, rej: 1.5 },
                'SUP-000008': { name: 'Rewards Republic', status: 'Suspended', markets: ['US', 'AU'], devices: 'MT', quality: 58, fraud: 9.4, rej: 12.0 }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            var FRAUD_MAX = 5;
            /* SUR-000001 has hand-set allocations on Supplier Allocation; the rest use the same derive rule */
            var FULL = { 'SUR-000001': [{ sup: 'SUP-000001', cpi: 2.10, completes: 214 }, { sup: 'SUP-000002', cpi: 2.25, completes: 121 }, { sup: 'SUP-000007', cpi: 1.50, completes: 77 }] };
            function derive(sid) {
                var b = BASICS[sid], comp = b[4], cpi = +(b[3] * 0.64).toFixed(2), blocked = CLIENT_BLOCKS[b[1]] || [];
                var picks = Object.keys(SUPPLIERS).filter(function(k) {
                    var s = SUPPLIERS[k];
                    return s.status === 'Active' && s.markets.indexOf(b[2]) > -1 && blocked.indexOf(k) < 0 && s.fraud <= FRAUD_MAX && b[5].split('').some(function(d) { return s.devices.indexOf(d) > -1; });
                }).sort(function(x, y) { return SUPPLIERS[y].quality - SUPPLIERS[x].quality; }).slice(0, 2);
                var c1 = Math.round(comp * 0.6);
                return picks.map(function(k, i) { return { sup: k, cpi: +(cpi * (i ? 1.08 : 1)).toFixed(2), completes: picks.length === 1 ? comp : (i ? comp - c1 : c1) }; });
            }
            /* Completes per reconciliation period when a survey spans two months (the rest fall in the later month) */
            var SPLIT = { 'SUR-000003': 14, 'SUR-000004': 4, 'SUR-000015': 262, 'SUR-000018': 105 };
            /* Survey-period state. rej: completes the client rejected (a number from the reconciliation record, or 'rate' from supplier quality);
               review 'file' = the client file is in, 'live' = in field with early client feedback only, 'none' = waiting for the client file */
            var PERIOD_STATE = {
                'SUR-000012|2026-07': { review: 'file', rej: 14, recon: 'Reconciled', invoice: 'Paid', pay: 'Paid', rec: 'REC-000188' },
                'SUR-000005|2026-09': { review: 'file', rej: 38, reason: 'Speeding', recon: 'Discrepancy', invoice: 'Draft', pay: 'Pending', rec: 'REC-000214' },
                'SUR-000006|2026-09': { review: 'file', rej: 9, recon: 'Reconciled', invoice: 'Draft', pay: 'Pending', rec: 'REC-000215' },
                'SUR-000015|2026-09': { review: 'file', rej: 'rate', recon: 'Reconciled', invoice: 'Draft', pay: 'Pending' },
                'SUR-000015|2026-10': { review: 'file', rej: 12, recon: 'Open', invoice: 'Not Invoiced', pay: 'Not Due', rec: 'REC-000226' },
                'SUR-000018|2026-09': { review: 'file', rej: 4, reason: 'Open-end quality', recon: 'In Progress', invoice: 'Draft', pay: 'Pending', rec: 'REC-000219' },
                'SUR-000018|2026-10': { review: 'none', recon: 'Open', invoice: 'Not Invoiced', pay: 'Not Due', rec: 'REC-000227' },
                'SUR-000003|2026-09': { review: 'file', rej: 'rate', recon: 'Reconciled', invoice: 'Sent', pay: 'Approved' },
                'SUR-000004|2026-09': { review: 'file', rej: 'rate', recon: 'Reconciled', invoice: 'Sent', pay: 'Approved' }
            };
            var LIVE_STATE = { review: 'live', recon: 'In Field', invoice: 'Not Invoiced', pay: 'Not Due' };
            /* Supplier-fault reasons are not paid; the others HBG absorbs and still pays the supplier */
            var FAULT_REASONS = ['Speeding', 'Straightlining', 'Open-end quality', 'Duplicate respondent', 'Failed attention check'], OTHER_REASONS = ['Over quota', 'Client link error'];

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
            function lastOfMonth(key) { var d = new Date(key + '-01T00:00:00'); return ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
            var rnd = seeded('finance-transactions');
            function pick(a) { return a[Math.floor(rnd() * a.length)]; }
            function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

            var ROWS = [], seq = 5214400, NOW = new Date(TODAY + 'T' + NOW_HOUR + ':00:00');
            $.each(BASICS, function(sid, b) {
                var allocs = FULL[sid] || derive(sid), start = b[7], end = b[8] < TODAY ? b[8] : TODAY;
                /* Periods this survey's completes fall in, with how many in each */
                var periods = [], firstKey = start.slice(0, 7), lastKey = end.slice(0, 7);
                if (firstKey === lastKey) { periods.push([firstKey, b[4]]); }
                else { periods.push([firstKey, SPLIT[sid]], [lastKey, b[4] - SPLIT[sid]]); }
                /* Supplier for each complete, in the allocation's proportions */
                var supList = [];
                allocs.forEach(function(a) { for (var i = 0; i < a.completes; i++) { supList.push(a); } });
                shuffle(supList);
                var at = 0;
                periods.forEach(function(p) {
                    var key = p[0], n = p[1], st = PERIOD_STATE[sid + '|' + key] || LIVE_STATE;
                    var from = start > key + '-01' ? start : key + '-01', to = end < lastOfMonth(key) ? end : lastOfMonth(key);
                    var span = (new Date(to + 'T00:00:00') - new Date(from + 'T00:00:00')) / 86400000 + 1;
                    var rows = [];
                    for (var i = 0; i < n; i++, at++) {
                        var a = supList[at], t = new Date(from + 'T00:00:00');
                        t.setDate(t.getDate() + Math.floor(rnd() * span)); t.setHours(Math.floor(rnd() * 24), Math.floor(rnd() * 60));
                        if (t > NOW) { t = new Date(NOW.getTime() - Math.floor(rnd() * 600) * 60000); }
                        var entered = new Date(t.getTime() - (b[9] * (0.8 + rnd() * 0.6) + 1) * 60000);
                        seq += 1 + Math.floor(rnd() * 3);
                        rows.push({
                            id: 'FT-' + seq, txn: 'TXN-' + ('00000000' + Math.floor(rnd() * 1e9)).slice(-9), session: 'RS-' + ymd(t).replace(/-/g, '').slice(2) + '-' + ('000' + Math.floor(rnd() * 900 + 10)).slice(-4),
                            resp: 'RSP-0' + (204118 + Math.floor(rnd() * 12000)), ts: t, entered: entered, sid: sid, survey: b[0], client: b[1], country: b[2], sup: a.sup,
                            cpi: b[3], scpi: a.cpi, period: key, review: 'Approved', reason: '', billable: true, payable: true, reviewedOn: '',
                            recon: st.recon, invoice: st.invoice, pay: st.pay, rec: st.rec || '', adjust: []
                        });
                    }
                    /* Client review: the reconciliation record's count, or a rate that follows supplier quality */
                    var rej = st.rej === 'rate' || st.review === 'live' ? rows.filter(function(r) { return rnd() * 100 < SUPPLIERS[r.sup].rej * (st.review === 'live' ? 0.5 : 1); }) : shuffle(rows.slice()).slice(0, st.rej || 0);
                    var fileDate = addDays(lastOfMonth(key) < TODAY ? lastOfMonth(key) : TODAY, 3);
                    rows.forEach(function(r) {
                        var isRej = rej.indexOf(r) > -1;
                        if (st.review === 'none' || (st.review === 'live' && !isRej)) { r.review = 'Pending'; r.billable = false; r.invoice = 'Not Invoiced'; return; }
                        if (isRej) {
                            r.review = 'Rejected'; r.reason = st.reason || (rnd() < 0.8 ? pick(FAULT_REASONS) : pick(OTHER_REASONS));
                            r.billable = false; r.payable = OTHER_REASONS.indexOf(r.reason) > -1;
                            r.invoice = 'Not Billable'; if (!r.payable) { r.pay = 'Not Payable'; }
                        }
                        var reviewDay = st.review === 'live' ? addDays(ymd(r.ts), 2) : (fileDate > TODAY ? TODAY : fileDate);
                        r.reviewedOn = reviewDay > TODAY ? TODAY : reviewDay;
                    });
                    ROWS = ROWS.concat(rows);
                });
            });
            /* Toluna agreed to pay half CPI for three partial completes on SUR-000006 */
            ROWS.filter(function(r) { return r.sid === 'SUR-000006' && r.review === 'Rejected'; }).slice(0, 3).forEach(function(r) {
                r.adjust.push({ side: 'rev', amount: 0.55, reason: 'Client agreed to pay 50% for a partial complete', by: 'Anita S.', on: '2026-10-05' });
                r.invoice = 'Draft';
            });
            ROWS.sort(function(a, b) { return b.ts - a.ts; });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function when(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function monthLong(key) { return new Date(key + '-01T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }); }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function adjSum(r, side) { return r.adjust.reduce(function(t, a) { return t + (a.side === side ? a.amount : 0); }, 0); }
            /* Revenue counts once the client approves; cost once the complete is payable. Adjustments add to either side */
            function revenue(r) { return (r.billable ? r.cpi : 0) + adjSum(r, 'rev'); }
            function cost(r) { return (r.payable ? r.scpi : 0) + adjSum(r, 'cost'); }
            function expected(r) { return r.review === 'Pending' ? r.cpi : 0; }
            var REVIEW_CLASS = { Approved: 'v-approved', Pending: 'v-pending', Rejected: 'v-rejected' };
            var RECON_CLASS = { 'Reconciled': 'c-reconciled', 'In Progress': 'c-progress', 'Open': 'c-open', 'Discrepancy': 'c-discrepancy', 'In Field': 'c-field' };
            var INVOICE_CLASS = { 'Paid': 'i-paid', 'Sent': 'i-sent', 'Draft': 'i-draft', 'Not Invoiced': 'i-none', 'Not Billable': 'i-none' };
            var PAY_CLASS = { 'Paid': 'i-paid', 'Approved': 'i-approved', 'Pending': 'i-pending', 'Not Due': 'i-none', 'Not Payable': 'i-hold' };

            /* Filter options */
            var periods = [];
            ROWS.forEach(function(r) { if (periods.indexOf(r.period) < 0) { periods.push(r.period); } });
            periods.sort().reverse().forEach(function(p) { $('#periodFilter').append(new Option(monthLong(p) + (p === TODAY.slice(0, 7) ? ' (to date)' : ''), p)); });
            $('#periodFilter').append(new Option('All periods', ''));
            Object.keys(BASICS).map(function(k) { return BASICS[k][1]; }).filter(function(c, i, a) { return a.indexOf(c) === i; }).sort().forEach(function(c) { $('#clientFilter').append(new Option(c, c)); });
            $.each(SUPPLIERS, function(k, s) { if (ROWS.some(function(r) { return r.sup === k; })) { $('#supplierFilter').append(new Option(s.name, k)); } });

            /* =====================================================
            DATATABLE
            ===================================================== */
            var table = $('#txnTable').DataTable({
                data: ROWS,
                deferRender: true,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'ts', render: function(d, t, r) { return t === 'display' ? '<span class="fin-name">' + r.id + '</span><span class="sub-value">' + when(d) + '</span>' : (t === 'filter' ? r.id + ' ' + r.txn + ' ' + r.session : d.getTime()); } },
                    { data: 'sid', render: function(d, t, r) {
                        if (t !== 'display') { return d + ' ' + r.client + ' ' + r.resp + ' ' + r.survey + ' ' + SUPPLIERS[r.sup].name; }
                        return '<a class="resp-id" href="../survey/survey-performance.php?id=' + d + '">' + d + '</a> · ' + esc(r.client) + '<div class="sub-value txn-sup">' + swatch(r.sup) + esc(SUPPLIERS[r.sup].name) + '</div><span class="sub-value txn-ref">' + r.resp + '</span>'; } },
                    { data: 'review', render: function(d, t, r) { return t === 'display' ? '<span class="status-badge ' + REVIEW_CLASS[d] + '">' + d + '</span>' + (r.reason ? '<span class="sub-value">' + esc(r.reason) + '</span>' : '') : d + ' ' + r.reason; } },
                    { data: 'cpi', className: 'num', render: function(d, t, r) {
                        var v = revenue(r);
                        if (t !== 'display') { return v + expected(r); }
                        return (r.review === 'Pending' ? '<span class="text-muted" title="Expected once the client approves">' + money(d) + '</span>' : money(v)) + (r.adjust.some(function(a) { return a.side === 'rev'; }) ? '<span class="adj-tag">ADJ</span>' : '') + '<div class="sub-value">' + (r.review === 'Pending' ? 'expected' : 'CPI ' + money(d)) + '</div>'; } },
                    { data: 'scpi', className: 'num', render: function(d, t, r) {
                        var v = cost(r);
                        if (t !== 'display') { return v; }
                        return money(v) + (r.adjust.some(function(a) { return a.side === 'cost'; }) ? '<span class="adj-tag">ADJ</span>' : '') + '<div class="sub-value">' + (r.payable ? 'CPI ' + money(d) : 'not payable') + '</div>'; } },
                    { data: 'id', className: 'num', render: function(d, t, r) {
                        var rev = revenue(r) + expected(r), m = rev - cost(r);
                        if (t !== 'display') { return m; }
                        return '<span class="' + (m < 0 ? 'margin-low' : '') + '">' + money(m) + '</span><div class="sub-value">' + (rev > 0 ? (m / rev * 100).toFixed(0) + '%' : 'no revenue') + '</div>'; } },
                    { data: 'recon', render: function(d, t, r) { return t === 'display' ? '<span class="status-badge ' + RECON_CLASS[d] + '">' + d + '</span><div class="sub-value">' + monthLong(r.period) + '</div>' : d + ' ' + monthLong(r.period); } },
                    { data: 'invoice', render: function(d, t, r) {
                        if (t !== 'display') { return d + ' ' + r.pay; }
                        return '<span class="status-badge ' + INVOICE_CLASS[d] + '" title="Client invoice">' + d + '</span><div class="sub-value">Supplier: ' + r.pay + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function() {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-view"><i> View Transaction</button>' +
                            '<button type="button" class="dropdown-item js-adjust"><i class="fas fa-sliders-h"></i> Add Adjustment</button>' +
                            '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No transactions.',
                    zeroRecords: 'No transactions match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ transactions',
                    infoEmpty: 'Showing 0 transactions',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            /* Filters */
            var reconView = '';
            function passes(r) {
                var p = $('#periodFilter').val(), c = $('#clientFilter').val(), s = $('#supplierFilter').val(), v = $('#reviewFilter').val();
                if (p && r.period !== p) { return false; }
                if (c && r.client !== c) { return false; }
                if (s && r.sup !== s) { return false; }
                if (v && r.review !== v) { return false; }
                if (reconView === 'open' && r.recon === 'Reconciled') { return false; }
                if (reconView === 'adjusted' && !r.adjust.length) { return false; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) { return settings.nTable.id !== 'txnTable' || passes(r); });
            function redraw() { table.draw(); renderSummary(); }
            $('#periodFilter, #clientFilter, #supplierFilter, #reviewFilter').on('change', redraw);
            var searchTimer;
            $('#txnSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#txnSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() {
                clearTimeout(searchTimer); $('#txnSearch').val(''); $('#clientFilter, #supplierFilter, #reviewFilter').val(''); $('#periodFilter').val(TODAY.slice(0, 7));
                $('#reconSwitch .btn').removeClass('active').first().addClass('active'); reconView = '';
                table.search(''); redraw();
            });
            $('#reconSwitch .btn').on('click', function() {
                $('#reconSwitch .btn').removeClass('active'); $(this).addClass('active');
                reconView = $(this).data('recon'); redraw();
            });

            /* Summary follows every filter */
            function renderSummary() {
                var rows = table.rows({ search: 'applied' }).data().toArray();
                var by = function(v) { return rows.filter(function(r) { return r.review === v; }).length; };
                var rev = 0, exp = 0, cst = 0, adj = 0, payable = 0;
                rows.forEach(function(r) { rev += revenue(r); exp += expected(r); cst += cost(r); adj += r.adjust.length; payable += r.payable ? 1 : 0; });
                var p = $('#periodFilter').val();
                $('#sumCount').text(num(rows.length)); $('#sumCountSub').text(num(by('Approved')) + ' approved, ' + num(by('Pending')) + ' pending, ' + num(by('Rejected')) + ' rejected');
                $('#sumRevenue').text(money(rev, 0)); $('#sumRevenueSub').text(exp ? money(exp, 0) + ' more expected from pending completes' : (adj ? adj + ' adjusted transaction' + (adj === 1 ? '' : 's') : 'all completes reviewed by the client'));
                $('#sumCost').text(money(cst, 0)); $('#sumCostSub').text(num(payable) + ' payable, ' + num(rows.length - payable) + ' not paid to suppliers');
                var base = rev + exp, m = base - cst;
                $('#sumMargin').html(money(m, 0)); $('#sumMarginSub').html('<b class="' + (base && m / base * 100 < 30 ? 'margin-low' : '') + '">' + (base ? (m / base * 100).toFixed(1) : '0.0') + '%</b> including expected revenue' + (p ? ' · ' + monthLong(p) : ''));
            }

            /* =====================================================
            TRANSACTION DETAIL
            ===================================================== */
            var current = null;
            function openTxn(r) {
                current = r;
                $('#txnTitle').text(r.id + ' · ' + r.sid);
                $('#txnModalSub').html('<span class="status-badge ' + REVIEW_CLASS[r.review] + '">' + r.review + '</span> <span class="status-badge ' + RECON_CLASS[r.recon] + '">' + r.recon + '</span> ' + esc(r.survey));
                var info = [['HBG Transaction', r.txn], ['Session', r.session], ['Respondent', r.resp], ['Completed', when(r.ts)],
                    ['Client', r.client + ' · ' + r.country], ['Supplier', SUPPLIERS[r.sup].name], ['Client Billable', r.billable ? 'Yes' : (r.review === 'Pending' ? 'Pending review' : 'No')], ['Supplier Payable', r.payable ? 'Yes' : 'No'],
                    ['Reconciliation Period', monthLong(r.period)], ['Invoice Status', r.invoice], ['Payment Status', r.pay], ['Currency', 'USD']];
                $('#txnGrid').html(info.map(function(x) { return '<div><span>' + x[0] + ' : </span> <b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                var lines = [['Client CPI', money(r.cpi)], ['Revenue' + (r.review === 'Pending' ? ' (expected)' : ''), money(r.billable ? r.cpi : expected(r))], ['Supplier CPI', money(r.scpi)], ['Cost', money(r.payable ? r.scpi : 0)]];
                r.adjust.forEach(function(a) { lines.push(['Adjustment to ' + (a.side === 'rev' ? 'revenue' : 'cost') + '<span class="sub-value">' + esc(a.reason) + ' · ' + esc(a.by) + ', ' + fmtDay(a.on) + '</span>', (a.amount > 0 ? '+' : '') + money(a.amount)]); });
                var m = revenue(r) + expected(r) - cost(r);
                $('#txnMoney').html(lines.map(function(x) { return '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>'; }).join('') + '<tr class="total"><td>Gross margin</td><td class="' + (m < 0 ? 'margin-low' : '') + '">' + money(m) + '</td></tr>');
                var period = monthLong(r.period), tl = [
                    [true, 'Entered from ' + SUPPLIERS[r.sup].name, when(r.entered)],
                    [true, 'Completed the survey', when(r.ts)],
                    [r.review !== 'Pending', r.review === 'Pending' ? 'Waiting for client review' : 'Client ' + r.review.toLowerCase() + (r.reason ? ': ' + r.reason : ''), r.reviewedOn ? fmtDay(r.reviewedOn) : 'Expected with the ' + period + ' client file'],
                    [r.recon === 'Reconciled', r.recon === 'In Field' ? 'Reconciliation starts after the survey closes' : 'Reconciliation ' + r.recon.toLowerCase(), r.rec ? r.rec + ' · ' + period : period],
                    [r.invoice === 'Sent' || r.invoice === 'Paid', r.invoice === 'Not Billable' ? 'Not invoiced: rejected by the client' : 'Client invoice ' + r.invoice.toLowerCase(), r.client],
                    [r.pay === 'Paid' || r.pay === 'Approved', r.pay === 'Not Payable' ? 'Supplier not paid for this complete' : 'Supplier payment ' + r.pay.toLowerCase(), SUPPLIERS[r.sup].name]
                ];
                $('#txnTimeline').html(tl.map(function(x) { return '<li class="' + (x[0] ? '' : 'todo') + '">' + esc(x[1]) + '<span class="tl-meta">' + esc(x[2]) + '</span></li>'; }).join(''));
                $('#txnRecon').attr('href', 'reconciliation.php' + (r.rec ? '?id=' + r.rec : '?survey=' + r.sid));
                $('#txnModal').modal('show');
            }
            $('#txnTable').on('click', '.js-view', function() { openTxn(rowOf(this)); });

            /* =====================================================
            ADJUSTMENTS: blocked once the money has moved (invoice or payment Paid)
            ===================================================== */
            var adjusting = null;
            function sideLocked(r, side) { return side === 'rev' ? r.invoice === 'Paid' : r.pay === 'Paid'; }
            function openAdjust(r) {
                adjusting = r;
                $('#adjSub').text(r.id + ' · ' + r.sid + ' · ' + SUPPLIERS[r.sup].name);
                $('#adjSide').val(sideLocked(r, 'rev') && !sideLocked(r, 'cost') ? 'cost' : 'rev').removeClass('is-invalid');
                $('#adjAmount').val('').removeClass('is-invalid'); $('#adjReason').val('').removeClass('is-invalid');
                previewAdjust();
                $('#adjModal').modal('show');
            }
            function previewAdjust() {
                var r = adjusting, side = $('#adjSide').val(), amt = parseFloat($('#adjAmount').val()) || 0;
                if (!r) { return; }
                if (sideLocked(r, side)) { $('#adjPreview').html('<div class="alert alert-warning py-2 mb-0"><i class="fas fa-lock mr-1"></i> The ' + (side === 'rev' ? 'client invoice' : 'supplier payment') + ' for this transaction is already paid. Raise a credit note or a supplier claim instead.</div>'); return; }
                var now = side === 'rev' ? revenue(r) : cost(r);
                $('#adjPreview').html((side === 'rev' ? 'Revenue' : 'Cost') + ' goes from <b>' + money(now) + '</b> to <b>' + money(now + amt) + '</b>.' + (side === 'rev' && r.invoice === 'Sent' ? ' The client invoice is already sent, so this is billed on the next invoice.' : ''));
            }
            $('#adjSide').on('change', previewAdjust); $('#adjAmount').on('input', function() { $(this).removeClass('is-invalid'); previewAdjust(); });
            $('#txnTable').on('click', '.js-adjust', function() { openAdjust(rowOf(this)); });
            $('#txnAdjust').on('click', function() { var r = current; $('#txnModal').one('hidden.bs.modal', function() { openAdjust(r); }).modal('hide'); });
            $('#adjOk').on('click', function() {
                var r = adjusting, side = $('#adjSide').val(), amt = parseFloat($('#adjAmount').val()), reason = $.trim($('#adjReason').val());
                var badAmt = !amt || !isFinite(amt), locked = sideLocked(r, side);
                $('#adjAmount').toggleClass('is-invalid', badAmt); $('#adjReason').toggleClass('is-invalid', !reason);
                if (badAmt || !reason || locked) { return; }
                /* In production: POST /api/finance/transactions/{id}/adjustments with { side, amount, reason } */
                r.adjust.push({ side: side, amount: Math.round(amt * 100) / 100, reason: reason, by: USER, on: TODAY });
                adjusting = null;
                $('#adjModal').modal('hide');
                table.row('#' + r.id).invalidate(); redraw();
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportTxn').on('click', function() {
                var rows = [['Financial Transaction ID', 'HBG Transaction ID', 'Completed', 'Survey', 'Client', 'Supplier ID', 'Supplier', 'Respondent', 'Client Review', 'Reason', 'Client Billable', 'Supplier Payable', 'Client CPI', 'Supplier CPI', 'Revenue', 'Expected Revenue', 'Cost', 'Adjustment', 'Adjustment Reason', 'Gross Margin', 'Currency', 'Reconciliation Period', 'Reconciliation Status', 'Invoice Status', 'Payment Status']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(r) {
                    var adj = adjSum(r, 'rev') - adjSum(r, 'cost');
                    rows.push([r.id, r.txn, ymd(r.ts) + ' ' + when(r.ts).split(', ')[1], r.sid, r.client, r.sup, SUPPLIERS[r.sup].name, r.resp, r.review, r.reason, r.billable ? 'Yes' : 'No', r.payable ? 'Yes' : 'No',
                        r.cpi.toFixed(2), r.scpi.toFixed(2), revenue(r).toFixed(2), expected(r).toFixed(2), cost(r).toFixed(2), adj.toFixed(2), r.adjust.map(function(a) { return a.reason; }).join('; '),
                        (revenue(r) + expected(r) - cost(r)).toFixed(2), 'USD', r.period, r.recon, r.invoice, r.pay]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-transactions.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            /* Deep links: ?survey=SUR-000005, ?client=Toluna, ?supplier=SUP-000002, ?period=2026-09 or all, ?id=FT-... */
            var params = new URLSearchParams(window.location.search);
            $('#periodFilter').val(params.has('period') ? (params.get('period') === 'all' ? '' : params.get('period')) : TODAY.slice(0, 7));
            if ($('#periodFilter').val() === null) { $('#periodFilter').val(''); }
            if (params.get('client')) { $('#clientFilter').val(params.get('client')); }
            if (params.get('supplier') && SUPPLIERS[params.get('supplier')]) { $('#supplierFilter').val(params.get('supplier')); }
            if (params.get('survey')) { $('#txnSearch').val(params.get('survey')); table.search(params.get('survey')); if (!params.has('period')) { $('#periodFilter').val(''); } }
            var hit = params.get('id') && ROWS.filter(function(r) { return r.id === params.get('id'); })[0];
            if (hit) { $('#periodFilter').val(''); $('#txnSearch').val(hit.id); table.search(hit.id); }
            redraw();
            if (hit) { openTxn(hit); }
        });
    </script>

<?php include("../footer.php") ?>
