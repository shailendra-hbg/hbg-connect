<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list help-support">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-life-ring"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Help &amp; Support</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <a class="btn btn-light-custom btn-sm mr-2" href="#statusCard"><i class="fas fa-heartbeat"></i> Platform Status</a>
                        <button id="newTicket" class="btn btn-primary border-radius btn-sm"><i class="fas fa-ticket-alt"></i> Raise a Ticket</button>
                    </div>
                </div>
            </div>

            <!-- SEARCH -->
            <div class="card payslip-card position-relative flex-fill p-3 custom-card">
                <div class="input-group">
                    <input id="helpSearch" class="form-control" placeholder="Search guides, runbooks, dictionaries and FAQs, for example: rotate API key, account locked, reconciliation">
                    <span class="input-group-append"><button class="btn btn-outline-theme" id="searchBtn"><i class="fas fa-search"></i></button></span>
                </div>
                <div class="small text-muted mt-2" id="searchSub"></div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-go="ticketCard">
                        <div class="card-body p-0">
                            <div class="summary-label"> Open Tickets </div>
                            <div class="summary-value" id="sumTickets"> 0 </div>
                            <div class="summary-change" id="sumTicketsSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-ticket-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-go="statusCard">
                        <div class="card-body p-0">
                            <div class="summary-label"> Platform Status </div>
                            <div class="summary-value" id="sumStatus"> 0 </div>
                            <div class="summary-change" id="sumStatusSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-heartbeat"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-go="kbCard">
                        <div class="card-body p-0">
                            <div class="summary-label"> Help Articles </div>
                            <div class="summary-value" id="sumArticles"> 0 </div>
                            <div class="summary-change" id="sumArticlesSub"></div>
                            <div class="summary-icon purple"><i class="fas fa-book"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-go="releaseCard">
                        <div class="card-body p-0">
                            <div class="summary-label"> Latest Release </div>
                            <div class="summary-value" id="sumRelease"> 0 </div>
                            <div class="summary-change" id="sumReleaseSub"></div>
                            <div class="summary-icon green"><i class="fas fa-rocket"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-lg-8">
                    <!-- KNOWLEDGE HUB -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card" id="kbCard">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-book"></i> </div>
                        <div>
                            <h3 class="card-title">Knowledge Hub</h3>
                            <div class="section-subtitle" id="kbSub">Guides, API documentation, dictionaries, runbooks and SOPs (PRD 11.21)</div>
                        </div>
                    </div>
                    <select id="audFilter" class="custom-select custom-select-sm w-auto"><option value=""> Any Audience </option></select>
                </div>
                        <div class="px-3 pt-3" id="catChips"></div>
                        <div class="table-responsive">
                            <table id="kbTable" class="table custom-table fin-table">
                                <thead><tr><th>Article</th><th>Category</th><th>For</th><th>Updated</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>

                    <!-- FAQ -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card" id="faqCard">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon primary"> <i class="fas fa-question-circle"></i> </div>
                        <div>
                            <h3 class="card-title">Frequently Asked Questions</h3>
                            <div class="section-subtitle" id="faqSub">Quick answers to what people ask support most</div>
                        </div>
                    </div>
                </div>
                        <div class="p-3" id="faqList"></div>
                    </div>
                </div>

                <div class="col-lg-4">
                    <!-- STATUS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card" id="statusCard">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-heartbeat"></i> </div>
                        <div>
                            <h3 class="card-title">Platform Status</h3>
                            <div class="section-subtitle" id="statusSub"></div>
                        </div>
                    </div>
                </div>
                        <div class="p-3">
                            <ul class="fin-history" id="statusList"></ul>
                            <div class="section-subtitle font-weight-bold mt-3 mb-2">Incidents, last 14 days</div>
                            <ul class="fin-history" id="incidentList"></ul>
                        </div>
                    </div>

                    <!-- CONTACTS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-headset"></i> </div>
                        <div>
                            <h3 class="card-title">Who to Contact</h3>
                            <div class="section-subtitle" id="contactSub">Each ticket category goes to one of these teams</div>
                        </div>
                    </div>
                </div>
                        <div class="p-3"><ul class="fin-history" id="contactList"></ul></div>
                    </div>

                    <!-- RELEASES -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card" id="releaseCard">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon primary"> <i class="fas fa-rocket"></i> </div>
                        <div>
                            <h3 class="card-title">Release Notes</h3>
                            <div class="section-subtitle" id="releaseSub">What changed in HBG Connect</div>
                        </div>
                    </div>
                </div>
                        <div class="p-3"><ul class="fin-history" id="releaseList"></ul></div>
                    </div>
                </div>
            </div>

            <!-- TICKETS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card" id="ticketCard">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon danger"> <i class="fas fa-ticket-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Support Tickets</h3>
                            <div class="section-subtitle" id="ticketSub">Questions, problems and requests raised with the HBG teams</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="tSearch" class="form-control" placeholder="Ticket ID, subject, related ID...">
                                <span class="input-group-append"><button class="btn btn-outline-theme btn-sm" id="tSearchBtn"><i class="fas fa-search"></i></button></span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="tStatus" class="custom-select">
                                <option value="open">Not resolved</option>
                                <option>Open</option>
                                <option>In progress</option>
                                <option>Waiting on you</option>
                                <option>Resolved</option>
                                <option value="">All tickets</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="tWho" class="custom-select">
                                <option value="mine">Raised by me</option>
                                <option value="">Raised by anyone</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6">
                            <button id="tReset" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="ticketTable" class="table custom-table fin-table">
                        <thead><tr><th>Ticket</th><th>Category</th><th>Priority</th><th>Raised By</th><th>Assigned To</th><th>Last Update</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- ARTICLE MODAL -->
    <div class="modal fade" id="articleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="aTitle">Article</h5>
                        <small class="text-muted" id="aSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small" id="aBody"></div>
                    <div class="section-subtitle font-weight-bold mt-3 mb-2" id="aRelTitle">Related</div>
                    <ul class="fin-history" id="aRelated"></ul>
                </div>
                <div class="modal-footer">
                    <span class="small text-muted mr-auto" id="aHelpful">Was this helpful?
                        <button type="button" class="btn btn-light-custom btn-sm ml-1 js-vote" data-v="1"><i class="fas fa-thumbs-up"></i> Yes</button>
                        <button type="button" class="btn btn-light-custom btn-sm js-vote" data-v="0"><i class="fas fa-thumbs-down"></i> No</button>
                    </span>
                    <a class="btn btn-light-custom" id="aOpen" href="#"><i class="fas fa-external-link-alt"></i> Open Page</a>
                    <button type="button" class="btn btn-primary border-radius" id="aTicket"><i class="fas fa-ticket-alt"></i> Still Stuck? Raise a Ticket</button>
                </div>
            </div>
        </div>
    </div>

    <!-- NEW TICKET MODAL -->
    <div class="modal fade" id="newModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Raise a Ticket</h5>
                        <small class="text-muted" id="nSub">The team for the category picks it up. You get updates in-app and by email.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="nErrors"></div>
                    <div class="form-row">
                        <div class="form-group col-md-4"><label for="nCat">Category</label><select id="nCat" class="custom-select"></select></div>
                        <div class="form-group col-md-4"><label for="nPri">Priority</label>
                            <select id="nPri" class="custom-select"><option value="P1">P1: work has stopped</option><option value="P2">P2: work is slowed</option><option value="P3" selected>P3: question or minor issue</option><option value="P4">P4: request or idea</option></select></div>
                        <div class="form-group col-md-4"><label for="nRef">Related ID (optional)</label><input id="nRef" class="form-control" placeholder="INT-003, SUR-000004, ALT-000342"><div class="invalid-feedback">Use an HBG ID such as INT-003 or SUR-000004.</div></div>
                        <div class="form-group col-12"><label for="nSubject">Subject</label><input id="nSubject" class="form-control" maxlength="120"><div class="invalid-feedback">10 to 120 characters.</div></div>
                        <div class="form-group col-12"><label for="nDesc">What happened, and what did you expect?</label><textarea id="nDesc" class="form-control" rows="4" maxlength="4000"></textarea><div class="invalid-feedback">Describe the problem in at least 30 characters.</div></div>
                        <div class="form-group col-12 d-none" id="nImpactGroup"><label for="nImpact">Business impact (needed for P1)</label><input id="nImpact" class="form-control" maxlength="200" placeholder="For example: all Toluna surveys stopped receiving respondents"><div class="invalid-feedback">Say what has stopped.</div></div>
                        <div class="form-group col-md-8 mb-0"><label for="nFile">Screenshot or file (optional)</label><input id="nFile" type="file" class="form-control-file" accept=".png,.jpg,.jpeg,.pdf,.csv,.txt,.har"><small class="form-text text-muted">PNG, JPG, PDF, CSV, TXT or HAR, up to 10 MB. Do not attach API keys or passwords.</small><div class="invalid-feedback" id="nFileMsg"></div></div>
                    </div>
                    <div class="alert alert-info small py-2 mt-3 mb-0 d-none" id="nSuggest"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-primary border-radius" id="nSubmit"><i class="fas fa-paper-plane"></i> Submit Ticket</button>
                </div>
            </div>
        </div>
    </div>

    <!-- TICKET MODAL -->
    <div class="modal fade" id="ticketModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="tTitle">Ticket</h5>
                        <small class="text-muted" id="tSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="tGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">Conversation</div>
                    <ul class="fin-history mb-3" id="tThread"></ul>
                    <div class="form-group mb-0" id="tReplyGroup"><label for="tReply">Reply</label><textarea id="tReply" class="form-control" rows="2"></textarea><div class="invalid-feedback">Write a reply first.</div></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom mr-auto" id="tClose"><i class="fas fa-check"></i> Mark Resolved</button>
                    <button type="button" class="btn btn-light-custom mr-auto" id="tReopen"><i class="fas fa-undo"></i> Reopen</button>
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary border-radius" id="tSend"><i class="fas fa-reply"></i> Send Reply</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You', ME_NAME = 'Vikram Nair', BASE = '<?php echo $base_url; ?>';
            /* Escalation times match System Settings > Notifications */
            var ESCALATE = { Critical: 30, High: 120 };
            var MAX_FILE = 10 * 1024 * 1024, FILE_TYPES = ['png', 'jpg', 'jpeg', 'pdf', 'csv', 'txt', 'har'];
            var REF_RE = /^(INT-\d{3}|SUR-\d{6}|ALT-\d{6}|ERR-\d{6}|ORG-\d{4}|USR-\d{4}|REC-\d{4,6}|SUP-\d{3,4}|CL-\d{3,4}|INV-\d{4,6}|TKT-\d{4})$/;

            function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
            function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
            function fmtDate(d) { var p = d.slice(0, 10).split('-'), m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return m[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] + (d.length > 10 ? ' ' + d.slice(11) : ''); }
            function daysAgo(d) { return Math.round((new Date(TODAY) - new Date(d.slice(0, 10))) / 864e5); }
            function link(path, text) { return '<a href="' + BASE + path + '">' + esc(text) + '</a>'; }

            /* =====================================================
            KNOWLEDGE HUB (PRD 11.21). In production: GET /api/help/articles
            Each article: [id, title, category, audience, updated, page, summary, steps]
            ===================================================== */
            var AUD = ['Everyone', 'Project Managers', 'Finance', 'Supply Team', 'Integrations', 'Administrators'];
            var ARTICLES = [
                ['KB-101', 'HBG Connect API overview and authentication', 'HBG API Documentation', 'Integrations', '2026-10-02', 'administration/api-settings.php', 'How partners authenticate with API keys, which base URLs to use for sandbox and live, and the rate limits that apply.',
                    ['Request a key pair from API Settings. Sandbox keys work only against the sandbox URL.', 'Send the key in the X-HBG-Key header and sign the body with the secret (HMAC SHA-256).', 'Default limit is 600 requests a minute per integration. A 429 response includes Retry-After.', 'Calls from IP addresses outside the allowed ranges are refused with 403.']],
                ['KB-102', 'Webhooks: events, retries and signature checks', 'HBG API Documentation', 'Integrations', '2026-09-18', 'administration/api-settings.php', 'Which events HBG sends, how retries back off, and how to verify the signature header.',
                    ['Each webhook has its own signing secret. Verify X-HBG-Signature before trusting the payload.', 'Failed deliveries retry 5 times over about 2 hours, then the webhook is flagged in Integration Failures.', 'Answer with any 2xx within 10 seconds. Do slow work after you respond.']],
                ['KB-103', 'Demand API: creating projects and surveys from a client system', 'Demand API Docs', 'Integrations', '2026-09-30', 'survey/create-survey.php', 'How a client pushes a project, its surveys, quotas and qualifications into HBG.',
                    ['POST /demand/projects creates the project. Surveys are created under it and start in Draft.', 'Qualifications must use codes from the Qualification Dictionary or the survey stays in Testing.', 'Quota changes are applied within one minute and are logged in Survey Activity.']],
                ['KB-104', 'Supply API: fetching surveys and sending respondents', 'Supply API Docs', 'Supply Team', '2026-10-06', 'survey/supplier-eligibility.php', 'How suppliers list eligible surveys, build entry links and receive completes.',
                    ['GET /supply/surveys returns only surveys the supplier is eligible for.', 'Entry links carry the HBG respondent ID. Do not reuse IDs across surveys.', 'Status callbacks follow the Status Dictionary. Unknown codes are raised as mapping exceptions.']],
                ['KB-105', 'Onboarding a new supplier integration', 'Partner Integration Guides', 'Integrations', '2026-10-12', 'administration/organizations.php', 'The eight supplier onboarding steps, from agreement to go-live.',
                    ['Create the organisation and sign the VSA. The supplier gets a SUP- ID when it is activated.', 'Issue sandbox keys and allow their IP ranges. A second admin must approve each range.', 'Run 20 test completes, map every status code, then pass the go-live checklist.']],
                ['KB-106', 'Onboarding a new client', 'Partner Integration Guides', 'Project Managers', '2026-08-27', 'administration/organizations.php', 'The six client onboarding steps and who signs off each one.',
                    ['Create the organisation and record the MSA. The client gets a CL- ID when it is activated.', 'API steps are skipped when the client only uses the portal.', 'Billing contact and currency are needed before the first invoice.']],
                ['KB-107', 'Status mapping: how partner codes become HBG statuses', 'Mapping Documentation', 'Integrations', '2026-10-15', 'alerts/api-exceptions.php', 'Why an unmapped partner status raises an exception and how to add the mapping.',
                    ['Every partner code must map to one HBG status: Complete, Terminate, Over Quota, Quality Term or Pending.', 'An unmapped code puts the respondent in Pending and raises an API exception.', 'Add the mapping in the integration, then reprocess the held respondents from the exception.']],
                ['KB-108', 'Qualification Dictionary: standard question codes', 'Qualification Dictionary', 'Project Managers', '2026-09-09', 'survey/targeting-qualifications.php', 'The standard codes for age, gender, region, income and B2B qualifications.',
                    ['Use the standard code wherever one exists, so every supplier can target it.', 'Custom qualifications need a precode list and go to the Supply Team for review.', 'Ranges such as age are inclusive at both ends.']],
                ['KB-109', 'Status Dictionary: what each respondent status means', 'Status Dictionary', 'Everyone', '2026-09-09', 'survey/survey-activity.php', 'Complete, Terminate, Over Quota, Quality Term, Pending and Reversed, and which are paid.',
                    ['Complete: paid to the supplier and billed to the client.', 'Terminate and Over Quota: not paid unless the agreement says so.', 'Quality Term and Reversed: removed in reconciliation and never paid.']],
                ['KB-110', 'Termination Dictionary: reasons and who sets them', 'Termination Dictionary', 'Project Managers', '2026-08-14', 'quality/respondent-quality.php', 'Standard termination reasons, from screen-out to speeding and duplicates.',
                    ['Screen-out reasons come from the survey. Quality reasons come from HBG checks.', 'Speeding and duplicate terminations can be disputed by the supplier within 14 days.']],
                ['KB-111', 'How routing picks a survey for a respondent', 'Routing Documentation', 'Supply Team', '2026-10-01', 'routing/routing-rules.php', 'The order routing rules run in, and how allocation and priority interact.',
                    ['Eligibility first: qualifications, country and supplier blocks.', 'Then rules in priority order, then the allocation split for the supplier.', 'Every decision is kept in Routing History for 90 days.']],
                ['KB-112', 'Changing supplier allocation without breaking quotas', 'Routing Documentation', 'Supply Team', '2026-09-22', 'routing/supplier-allocation.php', 'Safe ways to rebalance traffic while a survey is live.',
                    ['Allocation shares must add up to 100% per survey.', 'Lowering a supplier below its current completes closes it to new entries only.']],
                ['KB-113', 'Creating and launching a survey', 'User Guides', 'Project Managers', '2026-10-08', 'survey/create-survey.php', 'From draft to live: configuration, quotas, testing and launch.',
                    ['Create the survey, set the CPI and LOI, then add quotas and qualifications.', 'Run test links until the survey passes all checks. It moves to Ready.', 'Launch makes it Live and opens it to eligible suppliers.']],
                ['KB-114', 'Reading survey performance', 'User Guides', 'Project Managers', '2026-09-03', 'survey/survey-performance.php', 'Incidence, conversion, LOI and drop-off, and what normal looks like.',
                    ['Incidence below the quoted figure for 2 hours raises an alert.', 'Margin under 30% is flagged on the survey and in Critical Alerts.']],
                ['KB-115', 'Running a reconciliation', 'User Guides', 'Finance', '2026-10-10', 'finance/reconciliation.php', 'Upload the client file, review differences and lock the batch.',
                    ['Upload the client ID list. HBG matches IDs and lists reversals.', 'Reversed completes are taken off supplier payments in the next run.', 'A locked batch can only be reopened by a Finance Manager.']],
                ['KB-116', 'Invoices and supplier payments', 'User Guides', 'Finance', '2026-09-26', 'finance/invoices.php', 'When invoices are raised, how payments are approved, and how to export them.',
                    ['Invoices are raised after reconciliation is locked.', 'Supplier payments need approval from someone other than the person who prepared them.']],
                ['KB-117', 'Managing users, roles and access reviews', 'Admin Guides', 'Administrators', '2026-10-14', 'administration/users.php', 'Inviting users, giving roles, data access and the 90-day access review.',
                    ['Invites expire after 7 days. Resend from the user record.', 'Accounts lock after 5 failed sign-ins. An admin unlocks them from the Security tab.', 'Managers certify access every 90 days. A warning shows 14 days before.']],
                ['KB-118', 'Separation of duties rules', 'Admin Guides', 'Administrators', '2026-10-14', 'administration/roles-permissions.php', 'Which permissions must not sit with the same person, and how conflicts are shown.',
                    ['Four rules (SOD-01 to SOD-04) are checked whenever roles change.', 'A conflict can be accepted with a reason. It shows on the user and in Audit Logs.']],
                ['KB-119', 'Reading and exporting audit logs', 'Admin Guides', 'Administrators', '2026-10-16', 'administration/audit-logs.php', 'Filtering by actor or entity, following a correlation ID, and checking the log has not been changed.',
                    ['Use the correlation ID to see every change made by one action.', 'Verify Log checks the hash chain. Any break is shown on the entry.', 'Exports are logged too.']],
                ['KB-120', 'Runbook: partner API is degraded or down', 'Technical Runbooks', 'Integrations', '2026-10-17', 'alerts/integration-failures.php', 'First checks and who to call when a partner API errors or slows down.',
                    ['Check Integration Failures for the error rate and the first failed call.', 'If over 25% of calls fail for 15 minutes, pause outbound traffic to that partner.', 'Raise a P1 ticket with Integrations and contact the partner on their listed escalation line.']],
                ['KB-121', 'Runbook: webhook postbacks failing', 'Technical Runbooks', 'Integrations', '2026-10-17', 'alerts/integration-failures.php', 'What to do when postbacks to a supplier fail repeatedly.',
                    ['Check the last response code. 401 usually means the supplier rotated their secret.', 'Failed postbacks are kept and can be replayed once the endpoint recovers.']],
                ['KB-122', 'Runbook: rotating a leaked API key', 'Technical Runbooks', 'Administrators', '2026-09-29', 'administration/api-settings.php', 'Revoke, reissue and confirm, without breaking live traffic.',
                    ['If the key is exposed, revoke it at once. Do not wait for a replacement.', 'Issue a new key and share it through the partner portal, never by email.', 'Check Audit Logs for calls made with the old key.']],
                ['KB-123', 'Release 4.8: Alert History, rule names and CSV exports', 'Release Notes', 'Everyone', '2026-10-15', 'alerts/alert-history.php', 'What changed in the October release.',
                    ['Alert History shows 90 days of alerts with charts by rule.', 'Alert rule names now match across Critical Alerts, Alert History and System Settings.']],
                ['KB-124', 'SOP: daily supply health check', 'SOPs', 'Supply Team', '2026-08-30', 'routing/traffic-distribution.php', 'The 15-minute morning check the Supply Team runs every working day.',
                    ['Check Critical Alerts, then Traffic Distribution for suppliers below 50% of their usual volume.', 'Review overnight quality terminations above 15%.']],
                ['KB-125', 'SOP: month-end finance close', 'SOPs', 'Finance', '2026-09-28', 'finance/finance-dashboard.php', 'Order of steps for closing the month.',
                    ['Lock all reconciliations for the month by the 3rd working day.', 'Raise invoices, then approve supplier payments by the 5th working day.']],
                ['KB-126', 'Troubleshooting: survey stuck in Testing', 'FAQ / Troubleshooting', 'Project Managers', '2026-10-09', 'survey/survey-configuration.php', 'The checks a survey must pass before it can be launched.',
                    ['A qualification code not in the dictionary keeps the survey in Testing.', 'The complete and terminate redirects must both be tested.']],
                ['KB-127', 'Troubleshooting: respondents marked Pending', 'FAQ / Troubleshooting', 'Supply Team', '2026-10-16', 'alerts/api-exceptions.php', 'Why respondents stay Pending and how they are released.',
                    ['Usually an unmapped partner status. Check API Exceptions for the integration.', 'Once mapped, reprocess from the exception and the statuses update.']],
                ['KB-128', 'Troubleshooting: export takes too long', 'FAQ / Troubleshooting', 'Finance', '2026-10-13', 'reports/export-center.php', 'Large exports run in the background. Where to find them.',
                    ['Exports over 50,000 rows are queued and appear in Export Center.', 'You get an in-app notice when the file is ready. Files are kept 7 days.']]
            ].map(function(a) { return { id: a[0], title: a[1], cat: a[2], aud: a[3], updated: a[4], page: a[5], summary: a[6], steps: a[7], votes: [0, 0] }; });
            var CATS = [];
            ARTICLES.forEach(function(a) { if (CATS.indexOf(a.cat) < 0) { CATS.push(a.cat); } });
            function article(id) { return ARTICLES.filter(function(a) { return a.id === id; })[0]; }

            /* FAQ: [question, answer html, article] */
            var FAQS = [
                ['My account is locked. What do I do?', 'Accounts lock after 5 failed sign-ins. Ask an administrator to unlock it from ' + link('administration/users.php', 'Users') + ', on the Security tab. If you use single sign-on, check with your own IT team first.', 'KB-117'],
                ['My invite link has expired.', 'Invites last 7 days. An administrator can resend it from your user record in Users.', 'KB-117'],
                ['How do I rotate an API key?', 'Open the integration in ' + link('administration/api-settings.php', 'API Settings') + ', choose Rotate on the key, then give the new key to the partner before you revoke the old one. If the key leaked, revoke first.', 'KB-122'],
                ['Why can\'t an integration go live?', 'The go-live checklist needs live keys, approved IP ranges, every status code mapped and 20 passing test completes. The integration page shows which item is missing.', 'KB-105'],
                ['Respondents are stuck in Pending.', 'This is almost always a partner status with no mapping. Look in ' + link('alerts/api-exceptions.php', 'API Exceptions') + ' for the integration, add the mapping, then reprocess.', 'KB-127'],
                ['What does "Cleared by system" mean on an alert?', 'The condition that raised the alert went away by itself, for example error rates fell back under the threshold. Nobody had to resolve it, but it stays in ' + link('alerts/alert-history.php', 'Alert History') + '.', 'KB-123'],
                ['Why is my survey still in Testing?', 'It has not passed every launch check. The usual causes are a qualification code that is not in the dictionary, or a redirect that was never tested.', 'KB-126'],
                ['When are suppliers paid?', 'After the month\'s reconciliation is locked. Payments are prepared and then approved by a second person, normally by the 5th working day.', 'KB-125'],
                ['When does an agreement need renewing?', 'MSAs and VSAs show a renewal warning 60 days before they end, on the organisation in ' + link('administration/organizations.php', 'Organizations') + '.', 'KB-106'],
                ['Who sees the tickets I raise?', 'The team for the category, plus administrators. Do not put API keys or passwords in a ticket. If you did, rotate the key.', '']
            ];

            /* =====================================================
            PLATFORM STATUS. In production: GET /api/status (same sources as Critical Alerts)
            ===================================================== */
            var COMPONENTS = [
                ['Admin portal and sign-in', 'Operational', ''],
                ['Survey routing', 'Operational', ''],
                ['Demand API', 'Operational', ''],
                ['Supply API', 'Operational', ''],
                ['Toluna API (INT-003)', 'Degraded', 'Unmapped status "Reconciling" since Oct 19, 09:12. See ALT-000342.'],
                ['Mobile Pulse postbacks (INT-011)', 'Degraded', '9% of postbacks failing. Tracked as MP-2231 with the partner.'],
                ['Rewards Republic (SUP-0214)', 'Disabled', 'Suspended by HBG on Oct 16 after a quality incident. Not a fault.'],
                ['Reports and exports', 'Operational', ''],
                ['Finance and billing', 'Operational', ''],
                ['Email and in-app notifications', 'Operational', '']
            ];
            var STATE_CLASS = { Operational: 'survey-live', Degraded: 'survey-paused', Outage: 'survey-closed', Disabled: 'survey-archived', Maintenance: 'survey-testing' };
            var INCIDENTS = [
                ['2026-10-19 09:12', 'Toluna "Reconciling" status not mapped', 'Open', 'High', 'alerts/api-exceptions.php'],
                ['2026-10-18 22:40', 'Mobile Pulse postback failures above 5%', 'Monitoring', 'Medium', 'alerts/integration-failures.php'],
                ['2026-10-16 11:05', 'Rewards Republic duplicate completes, supplier suspended', 'Resolved', 'Critical', 'administration/audit-logs.php?corr=COR-61120'],
                ['2026-10-12 06:30', 'Scheduled maintenance: database upgrade (25 minutes)', 'Completed', 'Low', ''],
                ['2026-10-08 15:20', 'Slow finance exports for large months', 'Resolved', 'Medium', 'reports/export-center.php']
            ];

            /* Contact teams. [team, covers, hours, email, categories] */
            var TEAMS = [
                ['Platform Support', 'Sign-in, accounts, bugs in the portal', 'Mon to Fri, 08:00 to 20:00 IST', 'support@hbgconnect.com', ['Account and access', 'Bug or error']],
                ['Integrations', 'API keys, webhooks, partner mappings', '24/7 for P1, otherwise Mon to Fri', 'integrations@hbgconnect.com', ['API and integrations']],
                ['Supply Team', 'Suppliers, routing and allocation', 'Mon to Sat, 07:00 to 23:00 IST', 'supply@hbgconnect.com', ['Supply and routing']],
                ['Project Operations', 'Surveys, quotas and targeting', 'Mon to Fri, 08:00 to 20:00 IST', 'projects@hbgconnect.com', ['Surveys and projects']],
                ['Finance Operations', 'Reconciliation, invoices and payments', 'Mon to Fri, 09:00 to 18:00 IST', 'finance@hbgconnect.com', ['Finance and billing']],
                ['Product Team', 'Ideas and feature requests', 'Reviewed weekly', 'product@hbgconnect.com', ['Feature request']]
            ];
            var CATEGORY_TEAM = {};
            TEAMS.forEach(function(t) { t[4].forEach(function(c) { CATEGORY_TEAM[c] = t[0]; }); });
            var TICKET_CATS = Object.keys(CATEGORY_TEAM);

            var RELEASES = [
                ['4.8', '2026-10-15', 'Alert History with 90 days of charts. Alert rule names match everywhere. CSV export on all admin tables.'],
                ['4.7', '2026-09-24', 'Separation of duties checks on roles. Access reviews every 90 days with manager sign-off.'],
                ['4.6', '2026-09-03', 'Four-eyes approval for API IP ranges. Webhook signing secrets per endpoint.'],
                ['4.5', '2026-08-13', 'Supplier eligibility page. Speeding and duplicate detection moved to Quality.']
            ];

            /* =====================================================
            TICKETS. In production: GET /api/help/tickets, POST /api/help/tickets, POST /api/help/tickets/{id}/replies
            [id, subject, category, priority, raisedBy, assignee, created, updated, status, ref, thread [[when, who, text]]]
            ===================================================== */
            var TICKETS = [
                ['TKT-1042', 'Toluna "Reconciling" status needs a mapping', 'API and integrations', 'P2', USER, 'Neha Rao', '2026-10-19 09:30', '2026-10-19 12:45', 'In progress', 'ALT-000342',
                    [['2026-10-19 09:30', USER, 'Toluna started sending "Reconciling" this morning. 37 respondents are Pending on SUR-000004.'], ['2026-10-19 10:05', 'Neha Rao', 'Confirmed. Toluna added the code without notice. Adding it as Pending for now and asking them what it means.'], ['2026-10-19 12:45', 'Neha Rao', 'Toluna say it maps to Complete after their own check. Testing the mapping in sandbox before I change live.']]],
                ['TKT-1039', 'September finance export times out', 'Finance and billing', 'P3', USER, 'Arjun Mehta', '2026-10-14 16:10', '2026-10-17 11:20', 'Waiting on you', 'REC-2609',
                    [['2026-10-14 16:10', USER, 'Exporting all September transactions stops after a minute with no file.'], ['2026-10-15 09:40', 'Arjun Mehta', 'Large exports now run in the background since 4.8. Can you try again and check Export Center?'], ['2026-10-17 11:20', 'Arjun Mehta', 'Checking in. Did the file arrive in Export Center?']]],
                ['TKT-1037', 'Mobile Pulse postbacks returning 401', 'API and integrations', 'P2', 'Priya Sharma', 'Neha Rao', '2026-10-18 22:55', '2026-10-19 08:15', 'In progress', 'INT-011',
                    [['2026-10-18 22:55', 'Priya Sharma', 'About 9% of postbacks to Mobile Pulse fail with 401 since 22:40.'], ['2026-10-19 08:15', 'Neha Rao', 'Their secret was rotated on one server only. They are fixing it under MP-2231. Failed postbacks are kept for replay.']]],
                ['TKT-1036', 'Survey SUR-000017 stuck in Testing', 'Surveys and projects', 'P3', 'Rahul Verma', 'Kavya Iyer', '2026-10-16 10:00', '2026-10-16 14:30', 'Resolved', 'SUR-000017',
                    [['2026-10-16 10:00', 'Rahul Verma', 'All checks look green but it will not move to Ready.'], ['2026-10-16 14:30', 'Kavya Iyer', 'The household income qualification used an old code. Updated it and the survey is now Ready.']]],
                ['TKT-1035', 'Add Japanese to the survey language list', 'Feature request', 'P4', USER, 'Product Team', '2026-10-03 11:00', '2026-10-10 17:00', 'Resolved', '',
                    [['2026-10-03 11:00', USER, 'Two clients want Japan studies. Can Japanese be added to the language master list?'], ['2026-10-10 17:00', 'Product Team', 'Added in System Settings > Master Data > Languages.']]],
                ['TKT-1033', 'Supplier allocation does not add up after edit', 'Supply and routing', 'P3', 'Sanjay Kulkarni', 'Supply Team', '2026-10-15 13:20', '2026-10-15 13:20', 'Open', 'SUR-000009',
                    [['2026-10-15 13:20', 'Sanjay Kulkarni', 'After lowering Cint to 20% the total shows 95%. I expected the rest to rebalance.']]],
                ['TKT-1031', 'Invite email not received', 'Account and access', 'P3', 'Meera Pillai', 'Platform Support', '2026-10-13 09:05', '2026-10-13 10:10', 'Resolved', 'USR-0021',
                    [['2026-10-13 09:05', 'Meera Pillai', 'New starter did not get their invite.'], ['2026-10-13 10:10', 'Platform Support', 'Their mail server blocked it. Resent after they allowed hbgconnect.com.']]],
                ['TKT-1028', 'Duplicate completes from Rewards Republic', 'Supply and routing', 'P1', 'Priya Sharma', 'Supply Team', '2026-10-16 10:40', '2026-10-16 12:00', 'Resolved', 'SUP-0214',
                    [['2026-10-16 10:40', 'Priya Sharma', '41% of completes from Rewards Republic in the last hour are duplicates. Impact: client data on 3 live surveys.'], ['2026-10-16 11:05', 'Supply Team', 'Supplier suspended and traffic stopped. Reversals queued for reconciliation.'], ['2026-10-16 12:00', 'Supply Team', 'Closed. Follow-up review with the supplier is booked.']]],
                ['TKT-1024', 'Can approvers see the payment file before approving?', 'Finance and billing', 'P4', 'Arjun Mehta', 'Product Team', '2026-10-06 15:00', '2026-10-09 10:00', 'Open', '',
                    [['2026-10-06 15:00', 'Arjun Mehta', 'Approvers want a preview of the payment file next to the approve button.']]]
            ].map(function(t) { return { id: t[0], subject: t[1], cat: t[2], pri: t[3], by: t[4], to: t[5], created: t[6], updated: t[7], status: t[8], ref: t[9], thread: t[10] }; });
            var TICKET_CLASS = { 'Open': 'survey-ready', 'In progress': 'survey-testing', 'Waiting on you': 'survey-paused', 'Resolved': 'survey-archived' };
            var PRI_CLASS = { P1: 'survey-closed', P2: 'survey-paused', P3: 'survey-testing', P4: 'survey-archived' };
            var nextTicket = 1043;
            function ticket(id) { return TICKETS.filter(function(t) { return t.id === id; })[0]; }
            function mine(t) { return t.by === USER; }

            /* =====================================================
            SUMMARY CARDS
            ===================================================== */
            function renderCards() {
                var open = TICKETS.filter(function(t) { return mine(t) && t.status !== 'Resolved'; });
                var waiting = open.filter(function(t) { return t.status === 'Waiting on you'; }).length;
                $('#sumTickets').text(open.length);
                $('#sumTicketsSub').text(waiting ? plural(waiting, 'ticket') + ' waiting on you' : 'Nothing waiting on you');
                var issues = COMPONENTS.filter(function(c) { return c[1] === 'Degraded' || c[1] === 'Outage'; }).length;
                $('#sumStatus').text(issues ? plural(issues, 'issue') : 'All good');
                $('#sumStatusSub').text((COMPONENTS.length - issues - COMPONENTS.filter(function(c) { return c[1] === 'Disabled'; }).length) + ' of ' + COMPONENTS.length + ' components operational');
                $('#sumArticles').text(ARTICLES.length);
                $('#sumArticlesSub').text(ARTICLES.filter(function(a) { return daysAgo(a.updated) <= 14; }).length + ' updated in the last 14 days');
                $('#sumRelease').text(RELEASES[0][0]);
                $('#sumReleaseSub').text('Released ' + fmtDate(RELEASES[0][1]));
                $('#dataStamp').text('Signed in as ' + ME_NAME + ' · Status checked ' + fmtDate(TODAY + ' ' + NOW));
            }
            $('.summary-card[data-go]').on('click', function() { var el = document.getElementById($(this).data('go')); if (el) { el.scrollIntoView({ behavior: 'smooth' }); } });

            /* =====================================================
            KNOWLEDGE HUB TABLE
            ===================================================== */
            var catFilter = '';
            AUD.forEach(function(a) { $('#audFilter').append('<option>' + esc(a) + '</option>'); });
            function renderChips() {
                var h = '<div class="range-switch d-flex flex-wrap"><button type="button" class="btn btn-light-custom btn-sm mr-1 mb-1' + (catFilter ? '' : ' active') + '" data-cat="">All</button>';
                CATS.forEach(function(c) {
                    var n = ARTICLES.filter(function(a) { return a.cat === c; }).length;
                    h += '<button type="button" class="btn btn-light-custom btn-sm mr-1 mb-1' + (catFilter === c ? ' active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + ' (' + n + ')</button>';
                });
                $('#catChips').html(h + '</div>');
            }
            $('#catChips').on('click', 'button', function() { catFilter = $(this).data('cat'); renderChips(); kb.draw(); });

            var kb = $('#kbTable').DataTable({
                data: ARTICLES, pageLength: 8, lengthChange: false, autoWidth: false, order: [[3, 'desc']],
                dom: 'rt<"datatable-footer row align-items-center"<"col-md-6"i><"col-md-6"p>>',
                language: { info: 'Showing _START_ to _END_ of _TOTAL_ articles', infoEmpty: 'No articles', infoFiltered: '', zeroRecords: 'No article matches. Try other words, or raise a ticket.' },
                columns: [
                    { data: 'title', render: function(d, t, a) { return t === 'display' ? '<a href="#" class="fin-name js-article" data-id="' + a.id + '">' + esc(d) + '</a><span class="sub-value d-block">' + esc(a.summary) + '</span>' : d + ' ' + a.summary + ' ' + a.steps.join(' '); } },
                    { data: 'cat' },
                    { data: 'aud' },
                    { data: 'updated', render: function(d, t) { return t === 'display' ? fmtDate(d) : d; } }
                ]
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, a) {
                if (settings.nTable.id !== 'kbTable') { return true; }
                var aud = $('#audFilter').val();
                if (catFilter && a.cat !== catFilter) { return false; }
                if (aud && a.aud !== aud && a.aud !== 'Everyone') { return false; }
                return true;
            });
            $('#audFilter').on('change', function() { kb.draw(); });

            /* Search box at the top searches articles and FAQs together */
            function runSearch() {
                var q = $.trim($('#helpSearch').val());
                kb.search(q).draw();
                var words = q.toLowerCase().split(/\s+/).filter(Boolean), faqHits = 0;
                $('#faqList .js-faq').each(function(i) {
                    var text = (FAQS[i][0] + ' ' + FAQS[i][1]).toLowerCase(), hit = !words.length || words.every(function(w) { return text.indexOf(w) >= 0; });
                    $(this).toggleClass('d-none', !hit); if (hit) { faqHits++; }
                });
                $('#searchSub').text(q ? plural(kb.rows({ search: 'applied' }).count(), 'article') + ' and ' + plural(faqHits, 'FAQ') + ' match "' + q + '".' + (kb.rows({ search: 'applied' }).count() + faqHits ? '' : ' Raise a ticket and the right team will answer.') : '');
                if (q) { document.getElementById('kbCard').scrollIntoView({ behavior: 'smooth' }); }
            }
            var st;
            $('#helpSearch').on('input', function() { clearTimeout(st); st = setTimeout(function() { var y = window.scrollY; runSearch(); window.scrollTo(0, y); }, 300); })
                .on('keydown', function(e) { if (e.key === 'Enter') { runSearch(); } });
            $('#searchBtn').on('click', runSearch);

            /* Article modal */
            var openArticle = null;
            function showArticle(id) {
                var a = article(id); if (!a) { return; }
                openArticle = a;
                $('#aTitle').text(a.title);
                $('#aSub').text(a.id + ' · ' + a.cat + ' · For ' + a.aud + ' · Updated ' + fmtDate(a.updated));
                $('#aBody').html('<p>' + esc(a.summary) + '</p><ol class="pl-3 mb-0">' + a.steps.map(function(s) { return '<li class="mb-1">' + esc(s) + '</li>'; }).join('') + '</ol>');
                var rel = ARTICLES.filter(function(x) { return x.cat === a.cat && x.id !== a.id; }).slice(0, 3);
                $('#aRelTitle').toggleClass('d-none', !rel.length);
                $('#aRelated').html(rel.map(function(x) { return '<li><a href="#" class="js-article" data-id="' + x.id + '">' + esc(x.title) + '</a><span class="fh-meta">' + esc(x.cat) + '</span></li>'; }).join(''));
                $('#aOpen').attr('href', BASE + a.page);
                $('#aHelpful').html(voteHtml(a));
                $('#articleModal').modal('show');
            }
            function voteHtml(a) {
                if (a.voted != null) { return 'Thanks for the feedback.' + (a.voted ? '' : ' If you are still stuck, raise a ticket.'); }
                return 'Was this helpful? <button type="button" class="btn btn-light-custom btn-sm ml-1 js-vote" data-v="1"><i class="fas fa-thumbs-up"></i> Yes</button> <button type="button" class="btn btn-light-custom btn-sm js-vote" data-v="0"><i class="fas fa-thumbs-down"></i> No</button>';
            }
            $(document).on('click', '.js-article', function(e) { e.preventDefault(); showArticle($(this).data('id')); });
            $('#articleModal').on('click', '.js-vote', function() { openArticle.voted = +$(this).data('v'); openArticle.votes[openArticle.voted ? 0 : 1]++; $('#aHelpful').html(voteHtml(openArticle)); });
            $('#aTicket').on('click', function() { var a = openArticle; $('#articleModal').modal('hide'); openNew({ subject: '', desc: 'I read ' + a.id + ' (' + a.title + ') and still need help: ' }); });

            /* =====================================================
            FAQ, STATUS, CONTACTS, RELEASES
            ===================================================== */
            $('#faqList').html(FAQS.map(function(f, i) {
                return '<div class="js-faq border-bottom py-2"><a href="#faq' + i + '" data-toggle="collapse" class="d-flex justify-content-between font-weight-bold small text-dark"><span>' + esc(f[0]) + '</span><i class="fas fa-chevron-down ml-2"></i></a>' +
                    '<div class="collapse small pt-2" id="faq' + i + '">' + f[1] + (f[2] ? ' <a href="#" class="js-article" data-id="' + f[2] + '">Read the guide</a>' : '') + '</div></div>';
            }).join(''));

            function renderStatus() {
                var bad = COMPONENTS.filter(function(c) { return c[1] !== 'Operational'; });
                $('#statusSub').text(bad.length ? plural(bad.length, 'component') + ' need attention. Checked ' + NOW + ' today.' : 'Everything is running normally.');
                $('#statusList').html(bad.concat(COMPONENTS.filter(function(c) { return c[1] === 'Operational'; })).map(function(c) {
                    return '<li class="d-flex justify-content-between align-items-start"><span>' + esc(c[0]) + (c[2] ? '<span class="fh-meta">' + esc(c[2]) + '</span>' : '') + '</span><span class="badge ' + STATE_CLASS[c[1]] + ' ml-2">' + c[1] + '</span></li>';
                }).join(''));
                $('#incidentList').html(INCIDENTS.map(function(i) {
                    var title = i[4] ? link(i[4], i[1]) : esc(i[1]);
                    return '<li>' + title + '<span class="fh-meta">' + fmtDate(i[0]) + ' · ' + i[3] + ' · ' + i[2] + '</span></li>';
                }).join(''));
            }
            $('#contactList').html(TEAMS.map(function(t) {
                return '<li><b>' + esc(t[0]) + '</b><span class="fh-meta">' + esc(t[1]) + '</span><span class="fh-meta">' + esc(t[2]) + ' · <a href="mailto:' + t[3] + '">' + t[3] + '</a></span></li>';
            }).join('') + '<li><span class="fh-meta">Critical alerts escalate after ' + ESCALATE.Critical + ' minutes and High after ' + ESCALATE.High + ' minutes if nobody acknowledges them.</span></li>');
            $('#releaseList').html(RELEASES.map(function(r) { return '<li><b>Release ' + r[0] + '</b><span class="fh-meta">' + fmtDate(r[1]) + '</span>' + esc(r[2]) + '</li>'; }).join(''));

            /* =====================================================
            TICKETS TABLE
            ===================================================== */
            var tt = $('#ticketTable').DataTable({
                data: TICKETS, pageLength: 10, lengthChange: false, autoWidth: false, order: [[5, 'desc']],
                dom: 'rt<"datatable-footer row align-items-center"<"col-md-6"i><"col-md-6"p>>',
                language: { info: 'Showing _START_ to _END_ of _TOTAL_ tickets', infoEmpty: 'No tickets', infoFiltered: '', zeroRecords: 'No tickets match these filters' },
                columns: [
                    { data: 'id', render: function(d, t, r) { return t === 'display' ? '<a href="#" class="fin-name js-ticket" data-id="' + d + '">' + d + '</a><span class="sub-value d-block">' + esc(r.subject) + '</span>' : d + ' ' + r.subject + ' ' + r.ref; } },
                    { data: 'cat', render: function(d, t, r) { return t === 'display' ? esc(d) + (r.ref ? '<span class="sub-value d-block">' + esc(r.ref) + '</span>' : '') : d; } },
                    { data: 'pri', render: function(d, t) { return t === 'display' ? '<span class="badge ' + PRI_CLASS[d] + '">' + d + '</span>' : d; } },
                    { data: 'by', render: function(d, t) { return d === USER ? 'You' : esc(d); } },
                    { data: 'to' },
                    { data: 'updated', render: function(d, t) { return t === 'display' ? fmtDate(d) : d; } },
                    { data: 'status', render: function(d, t) { return t === 'display' ? '<span class="badge ' + TICKET_CLASS[d] + '">' + d + '</span>' : d; } },
                    { data: null, orderable: false, render: function(d, t, r) {
                        var items = '<button type="button" class="dropdown-item js-ticket" data-id="' + r.id + '"> <i class="fas fa-eye"></i> View</button>';
                        if (mine(r)) { items += r.status === 'Resolved' ? '<button type="button" class="dropdown-item js-tact" data-act="reopen" data-id="' + r.id + '"><i class="fas fa-undo"></i> Reopen</button>' : '<button type="button" class="dropdown-item js-tact" data-act="resolve" data-id="' + r.id + '"><i class="fas fa-check"></i> Mark Resolved</button>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ]
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) {
                if (settings.nTable.id !== 'ticketTable') { return true; }
                var s = $('#tStatus').val(), w = $('#tWho').val();
                if (s === 'open' && r.status === 'Resolved') { return false; }
                if (s && s !== 'open' && r.status !== s) { return false; }
                if (w === 'mine' && !mine(r)) { return false; }
                return true;
            });
            function drawTickets() { tt.search($.trim($('#tSearch').val())).draw(false); }
            var ts;
            $('#tSearch').on('input', function() { clearTimeout(ts); ts = setTimeout(drawTickets, 300); });
            $('#tSearchBtn').on('click', drawTickets);
            $('#tStatus, #tWho').on('change', drawTickets);
            $('#tReset').on('click', function() { $('#tSearch').val(''); $('#tStatus').val('open'); $('#tWho').val('mine'); drawTickets(); });

            function refresh(t) { tt.rows().every(function() { if (this.data() === t) { this.invalidate(); } }); drawTickets(); renderCards(); }
            function setStatus(t, status, note) { t.status = status; t.updated = TODAY + ' ' + NOW; t.thread.push([t.updated, USER, note]); refresh(t); }
            $('#ticketTable').on('click', '.js-tact', function() {
                var t = ticket($(this).data('id'));
                if ($(this).data('act') === 'resolve') { setStatus(t, 'Resolved', 'Marked resolved by you.'); } else { setStatus(t, 'Open', 'Reopened by you.'); }
            });

            /* Ticket modal */
            var openT = null;
            function showTicket(id) {
                var t = ticket(id); if (!t) { return; }
                openT = t;
                $('#tTitle').text(t.id + ': ' + t.subject);
                $('#tSub').html('<span class="badge ' + TICKET_CLASS[t.status] + '">' + t.status + '</span> · Raised ' + fmtDate(t.created) + ' by ' + esc(t.by === USER ? 'you' : t.by));
                var team = CATEGORY_TEAM[t.cat] || 'Platform Support';
                $('#tGrid').html('<div><span>Category : </span><b> ' + esc(t.cat) + '</b></div><div><span>Priority : </span><b> ' + t.pri + '</b></div><div><span>Team : </span><b> ' + esc(team) + '</b></div><div><span>Assigned to : </span><b> ' + esc(t.to) + '</b></div>' +
                    '<div><span>Related : </span><b> ' + (t.ref ? esc(t.ref) : 'None') + '</b></div><div><span>Last update : </span><b> ' + fmtDate(t.updated) + '</b></div>' + (t.impact ? '<div class="full"><span>Business impact : </span><b> ' + esc(t.impact) + '</b></div>' : '') + (t.file ? '<div class="full"><span>Attachment : </span><b> ' + esc(t.file) + '</b></div>' : ''));
                $('#tThread').html(t.thread.slice().reverse().map(function(m) { return '<li><b>' + esc(m[1] === USER ? 'You' : m[1]) + '</b><span class="fh-meta">' + fmtDate(m[0]) + '</span>' + esc(m[2]) + '</li>'; }).join(''));
                var can = mine(t) || t.to === USER, resolved = t.status === 'Resolved';
                $('#tReply').val('').removeClass('is-invalid');
                $('#tReplyGroup, #tSend').toggleClass('d-none', resolved);
                $('#tClose').toggleClass('d-none', resolved || !can);
                $('#tReopen').toggleClass('d-none', !resolved || !can);
                $('#ticketModal').modal('show');
                if (history.replaceState) { history.replaceState(null, '', '?ticket=' + t.id); }
            }
            $(document).on('click', '.js-ticket', function(e) { e.preventDefault(); showTicket($(this).data('id')); });
            $('#ticketModal').on('hidden.bs.modal', function() { if (history.replaceState) { history.replaceState(null, '', location.pathname); } });
            $('#tSend').on('click', function() {
                var txt = $.trim($('#tReply').val());
                if (!txt) { $('#tReply').addClass('is-invalid'); return; }
                /* A reply from the person who raised it hands the ticket back to the team */
                setStatus(openT, openT.status === 'Waiting on you' && mine(openT) ? 'In progress' : openT.status, txt);
                showTicket(openT.id);
            });
            $('#tClose').on('click', function() { setStatus(openT, 'Resolved', 'Marked resolved by you.'); showTicket(openT.id); });
            $('#tReopen').on('click', function() { setStatus(openT, 'Open', 'Reopened by you.'); showTicket(openT.id); });

            /* =====================================================
            RAISE A TICKET
            ===================================================== */
            TICKET_CATS.forEach(function(c) { $('#nCat').append('<option>' + esc(c) + '</option>'); });
            function openNew(pre) {
                pre = pre || {};
                $('#newModal .is-invalid').removeClass('is-invalid');
                $('#nErrors, #nSuggest').addClass('d-none');
                $('#nCat').val(TICKET_CATS[0]); $('#nPri').val('P3'); $('#nRef').val(pre.ref || ''); $('#nSubject').val(pre.subject || ''); $('#nDesc').val(pre.desc || ''); $('#nImpact').val(''); $('#nFile').val('');
                $('#nImpactGroup').addClass('d-none');
                $('#newModal').modal('show');
            }
            $('#newTicket').on('click', function() { openNew(); });
            $('#nPri').on('change', function() { $('#nImpactGroup').toggleClass('d-none', this.value !== 'P1'); });
            $('#nCat').on('change', function() { $('#nSub').text('Goes to ' + CATEGORY_TEAM[this.value] + '. You get updates in-app and by email.'); });

            /* Suggest articles from the subject before they submit */
            var sg;
            $('#nSubject').on('input', function() {
                clearTimeout(sg);
                var q = this.value.toLowerCase();
                sg = setTimeout(function() {
                    var words = q.split(/\W+/).filter(function(w) { return w.length > 3; }).map(function(w) { return w.slice(0, 5); });
                    var hits = words.length ? ARTICLES.map(function(a) {
                        var text = (a.title + ' ' + a.summary).toLowerCase();
                        return [a, words.filter(function(w) { return text.indexOf(w) >= 0; }).length];
                    }).filter(function(x) { return x[1]; }).sort(function(x, y) { return y[1] - x[1]; }).slice(0, 3) : [];
                    $('#nSuggest').toggleClass('d-none', !hits.length).html('These might already answer it: ' + hits.map(function(x) { return '<a href="#" class="js-article" data-id="' + x[0].id + '">' + esc(x[0].title) + '</a>'; }).join(', '));
                }, 300);
            });
            $('#newModal').on('click', '.js-article', function() { $('#newModal').modal('hide'); });

            function checkFile() {
                var f = $('#nFile')[0].files[0];
                if (!f) { return ''; }
                var ext = f.name.split('.').pop().toLowerCase();
                if (FILE_TYPES.indexOf(ext) < 0) { return 'That file type is not accepted.'; }
                if (f.size > MAX_FILE) { return 'The file is over 10 MB.'; }
                return '';
            }
            $('#nSubmit').on('click', function() {
                var errs = [], subj = $.trim($('#nSubject').val()), desc = $.trim($('#nDesc').val()), ref = $.trim($('#nRef').val()).toUpperCase(), pri = $('#nPri').val(), impact = $.trim($('#nImpact').val()), fileErr = checkFile();
                function bad(sel, ok, msg) { $(sel).toggleClass('is-invalid', !ok); if (!ok) { errs.push(msg); } }
                bad('#nSubject', subj.length >= 10 && subj.length <= 120, 'Subject must be 10 to 120 characters.');
                bad('#nDesc', desc.length >= 30, 'Describe the problem in at least 30 characters.');
                bad('#nRef', !ref || REF_RE.test(ref), 'Related ID is not an HBG ID.');
                bad('#nImpact', pri !== 'P1' || impact.length >= 5, 'P1 tickets need the business impact.');
                $('#nFileMsg').text(fileErr); bad('#nFile', !fileErr, fileErr);
                if (/(sk|pk)_(live|test)_[a-z0-9]{8,}|password\s*[:=]/i.test(desc)) { errs.push('The description looks like it contains a key or password. Remove it before sending.'); $('#nDesc').addClass('is-invalid'); }
                if (errs.length) { $('#nErrors').removeClass('d-none').html(errs.map(esc).join('<br>')); return; }
                var cat = $('#nCat').val(), f = $('#nFile')[0].files[0];
                var t = { id: 'TKT-' + (nextTicket++), subject: subj, cat: cat, pri: pri, by: USER, to: CATEGORY_TEAM[cat], created: TODAY + ' ' + NOW, updated: TODAY + ' ' + NOW, status: 'Open', ref: ref, impact: impact, file: f ? f.name : '',
                    thread: [[TODAY + ' ' + NOW, USER, desc]] };
                if (pri === 'P1') { t.thread.push([TODAY + ' ' + NOW, 'HBG Connect', CATEGORY_TEAM[cat] + ' on-call has been paged.']); }
                TICKETS.push(t); tt.row.add(t);
                $('#tStatus').val('open'); $('#tWho').val('mine'); $('#tSearch').val('');
                drawTickets(); renderCards();
                $('#newModal').modal('hide');
                $('#ticketSub').text(t.id + ' raised. ' + CATEGORY_TEAM[cat] + ' will pick it up.');
            });

            /* =====================================================
            START + DEEP LINKS: ?ticket=TKT-1042, ?article=KB-117, ?q=locked, ?new=1&ref=INT-003
            ===================================================== */
            renderCards(); renderChips(); renderStatus(); drawTickets();
            var P = new URLSearchParams(location.search);
            if (P.get('q')) { $('#helpSearch').val(P.get('q')); runSearch(); }
            if (P.get('article')) { showArticle(P.get('article')); }
            if (P.get('ticket')) { showTicket(P.get('ticket')); }
            if (P.get('new')) { openNew({ ref: P.get('ref') || '' }); }
        });
    </script>

<?php include("../footer.php") ?>
