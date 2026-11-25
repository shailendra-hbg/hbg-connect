<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list admin-system">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-cogs"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">System Settings</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-light-custom btn-sm mr-2" href="api-settings.php"><i class="fas fa-plug"></i> API Settings</a>
                        <a class="btn btn-primary border-radius btn-sm" href="audit-logs.php?area=Settings"><i class="fas fa-clipboard-list"></i> Audit Log</a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneGeneral">
                        <div class="card-body p-0">
                            <div class="summary-label"> Platform Time Zone </div>
                            <div class="summary-value" id="sumTz"> 0 </div>
                            <div class="summary-change" id="sumTzSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-globe"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneNotify">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Alert Rules </div>
                            <div class="summary-value" id="sumRules"> 0 </div>
                            <div class="summary-change" id="sumRulesSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-bell"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneMaster">
                        <div class="card-body p-0">
                            <div class="summary-label"> Master Data Values </div>
                            <div class="summary-value" id="sumMaster"> 0 </div>
                            <div class="summary-change" id="sumMasterSub"></div>
                            <div class="summary-icon purple"><i class="fas fa-database"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneModules">
                        <div class="card-body p-0">
                            <div class="summary-label"> Modules Switched On </div>
                            <div class="summary-value" id="sumMods"> 0 </div>
                            <div class="summary-change" id="sumModsSub"></div>
                            <div class="summary-icon green"><i class="fas fa-th-large"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-cogs"></i> </div>
                        <div>
                            <h3 class="card-title">Platform Configuration</h3>
                            <div class="section-subtitle">Settings that apply to everyone. Each save is written to the Audit Log with its reason.</div>
                        </div>
                    </div>
                </div>
                <ul class="nav nav-tabs px-3 pt-2" id="setTabs">
                    <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#paneGeneral">General</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneSecurity">Security &amp; Sign-in</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneNotify">Notifications &amp; Alert Rules</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneMaster">Master Data</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneModules">Modules &amp; Workflows</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneHistory">Change History</a></li>
                </ul>
                <div class="tab-content">
                    <div class="tab-pane fade show active" id="paneGeneral">
                        <div class="p-3">
                            <div class="alert alert-danger small py-2 d-none" id="generalErrors"></div>
                            <div class="form-row">
                                <div class="form-group col-md-4"><label for="gName">Platform name</label><input id="gName" type="text" class="form-control" maxlength="60"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-4"><label for="gTz">Default time zone</label><select id="gTz" class="custom-select"></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-4"><label for="gLang">Default language</label><select id="gLang" class="custom-select"></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gDate">Date format</label><select id="gDate" class="custom-select"><option value="MMM d, yyyy">Oct 19, 2026</option><option value="dd/MM/yyyy">19/10/2026</option><option value="MM/dd/yyyy">10/19/2026</option><option value="yyyy-MM-dd">2026-10-19</option></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gTime">Time format</label><select id="gTime" class="custom-select"><option value="24">24-hour (14:00)</option><option value="12">12-hour (2:00 PM)</option></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gNum">Number format</label><select id="gNum" class="custom-select"><option value="en-US">1,234,567.89</option><option value="de-DE">1.234.567,89</option><option value="en-IN">12,34,567.89</option></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gWeek">Week starts on</label><select id="gWeek" class="custom-select"><option>Monday</option><option>Sunday</option></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gCur">Reporting currency</label><select id="gCur" class="custom-select"></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gFy">Financial year starts</label><select id="gFy" class="custom-select"></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gRet">Keep resolved alerts in Critical Alerts for (days)</label><input id="gRet" type="number" class="form-control" min="1" max="30"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="gIdle">Show data as stale after (minutes)</label><input id="gIdle" type="number" class="form-control" min="1" max="120"><div class="invalid-feedback"></div></div>
                            </div>
                            <div class="detail-grid mb-2" id="gPreview"></div>
                            <div class="form-row mt-2">
                                <div class="form-group col-md-8 mb-0"><label for="generalReason">Reason for the change</label><input id="generalReason" class="form-control" maxlength="200"><div class="invalid-feedback">Give a reason.</div></div>
                                <div class="form-group col-md-4 mb-0 d-flex align-items-end">
                                    <button type="button" class="btn btn-light-custom mr-2 js-undo" data-area="general">Undo Changes</button>
                                    <button type="button" class="btn btn-primary border-radius js-save" data-area="general"><i class="fas fa-save"></i> Save</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneSecurity">
                        <div class="p-3">
                            <p class="small text-muted">Used by the Users page: sign-in, lockout, invites and access reviews.</p>
                            <div class="alert alert-danger small py-2 d-none" id="securityErrors"></div>
                            <div class="form-row">
                                <div class="form-group col-md-3"><label for="sIdle">Sign out after inactivity (minutes)</label><input id="sIdle" type="number" class="form-control" min="5" max="480"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sMax">Longest session (hours)</label><input id="sMax" type="number" class="form-control" min="1" max="24"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sLock">Lock account after failed sign-ins</label><input id="sLock" type="number" class="form-control" min="3" max="10"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sLockFor">Locked accounts unlock</label><select id="sLockFor" class="custom-select"><option value="admin">When an admin unlocks</option><option value="30">After 30 minutes</option><option value="60">After 1 hour</option><option value="1440">After 24 hours</option></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sPwLen">Minimum password length</label><input id="sPwLen" type="number" class="form-control" min="12" max="64"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sPwExp">Password expiry (days, 0 for never)</label><input id="sPwExp" type="number" class="form-control" min="0" max="365"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sMfa">Multi-factor authentication</label><select id="sMfa" class="custom-select"><option value="all">Required for everyone</option><option value="priv">Required for privileged roles</option></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sInvite">Invites valid for (days)</label><input id="sInvite" type="number" class="form-control" min="1" max="30"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sReview">Access review every (days)</label><input id="sReview" type="number" class="form-control" min="30" max="365"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sReviewWarn">Flag reviews due within (days)</label><input id="sReviewWarn" type="number" class="form-control" min="1" max="60"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sSso">Single sign-on domains</label><input id="sSso" type="text" class="form-control" placeholder="hbgknowledge.com"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="sExt">Allowed external domains (password sign-in)</label><input id="sExt" type="text" class="form-control" placeholder="nexadev.io"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-6"><div class="custom-control custom-switch mt-2"><input type="checkbox" class="custom-control-input" id="sBreach" ><label class="custom-control-label" for="sBreach">Block passwords found in known breaches</label></div></div>
                                <div class="form-group col-md-6"><div class="custom-control custom-switch mt-2"><input type="checkbox" class="custom-control-input" id="sConc" ><label class="custom-control-label" for="sConc">Allow more than one session per user</label></div></div>
                            </div>
                            <div class="form-row mt-2">
                                <div class="form-group col-md-8 mb-0"><label for="securityReason">Reason for the change</label><input id="securityReason" class="form-control" maxlength="200"><div class="invalid-feedback">Give a reason.</div></div>
                                <div class="form-group col-md-4 mb-0 d-flex align-items-end">
                                    <button type="button" class="btn btn-light-custom mr-2 js-undo" data-area="security">Undo Changes</button>
                                    <button type="button" class="btn btn-primary border-radius js-save" data-area="security"><i class="fas fa-save"></i> Save</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneNotify">
                        <div class="p-3">
                            <div class="alert alert-danger small py-2 d-none" id="notifyErrors"></div>
                            <div class="form-row">
                                <div class="form-group col-md-3"><label for="nFrom">Send emails from</label><input id="nFrom" type="email" class="form-control" maxlength="120"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="nDigest">Daily digest at</label><input id="nDigest" type="time" class="form-control" ><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="nQuietFrom">Quiet hours from</label><input id="nQuietFrom" type="time" class="form-control" ><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="nQuietTo">Quiet hours until</label><input id="nQuietTo" type="time" class="form-control" ><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="nEscCrit">Escalate unacknowledged Critical after (minutes)</label><input id="nEscCrit" type="number" class="form-control" min="5" max="240"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><label for="nEscHigh">Escalate unacknowledged High after (minutes)</label><input id="nEscHigh" type="number" class="form-control" min="15" max="1440"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-3"><div class="custom-control custom-switch mt-2"><input type="checkbox" class="custom-control-input" id="nInapp" checked disabled><label class="custom-control-label" for="nInapp">In-app notifications</label></div></div>
                                <div class="form-group col-md-3"><div class="custom-control custom-switch mt-2"><input type="checkbox" class="custom-control-input" id="nEmail" ><label class="custom-control-label" for="nEmail">Email notifications</label></div></div>
                            </div>
                            <p class="small text-muted mb-2">Critical alerts are always sent, even in quiet hours. Slack and Microsoft Teams are listed for later and stay off until they are approved as channels.</p>
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <div class="section-subtitle font-weight-bold">Alert Rules</div>
                                <select id="ruleType" class="custom-select custom-select-sm w-auto"><option value=""> All Types </option></select>
                            </div>
                            <div class="table-responsive">
                                <table id="ruleTable" class="table custom-table fin-table mb-0">
                                    <thead><tr><th>Rule</th><th>Threshold</th><th>Severity</th><th>Sent To</th><th>Channels</th><th>Status</th><th>Actions</th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                            <div class="form-row mt-2">
                                <div class="form-group col-md-8 mb-0"><label for="notifyReason">Reason for the change</label><input id="notifyReason" class="form-control" maxlength="200"><div class="invalid-feedback">Give a reason.</div></div>
                                <div class="form-group col-md-4 mb-0 d-flex align-items-end">
                                    <button type="button" class="btn btn-light-custom mr-2 js-undo" data-area="notify">Undo Changes</button>
                                    <button type="button" class="btn btn-primary border-radius js-save" data-area="notify"><i class="fas fa-save"></i> Save</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneMaster">
                        <div class="p-3">
                            <div class="row">
                                <div class="col-lg-3 mb-3">
                                    <ul class="fin-history" id="masterList"></ul>
                                </div>
                                <div class="col-lg-9">
                                    <div class="d-flex justify-content-between align-items-center flex-wrap mb-2">
                                        <div>
                                            <div class="section-subtitle font-weight-bold" id="mTitle"></div>
                                            <div class="small text-muted" id="mDesc"></div>
                                        </div>
                                        <div class="d-flex align-items-center">
                                            <input id="mSearch" class="form-control form-control-sm mr-2" placeholder="Search values">
                                            <button class="btn btn-primary border-radius btn-sm text-nowrap" id="mAdd"><i class="fas fa-plus"></i> Add Value</button>
                                        </div>
                                    </div>
                                    <div class="table-responsive">
                                        <table id="mTable" class="table custom-table fin-table mb-0">
                                            <thead><tr><th>Code</th><th>Name</th><th id="mExtraHead">Details</th><th class="num">Used By</th><th>Status</th><th>Actions</th></tr></thead>
                                            <tbody></tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneModules">
                        <div class="p-3">
                            <div class="alert alert-danger small py-2 d-none" id="modulesErrors"></div>
                            <div class="table-responsive mb-3">
                                <table id="modTable" class="table custom-table fin-table mb-0">
                                    <thead><tr><th>Module</th><th>Pages</th><th>Availability</th><th>Visible To</th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                            <div class="section-subtitle font-weight-bold mb-2">Workflow Settings</div>
                            <div class="form-row">
                                <div class="form-group col-md-4"><label for="wActivate">Survey go-live needs approval from</label><select id="wActivate" class="custom-select"><option value="none">Nobody (the project manager goes live)</option><option value="lead">An operations lead</option></select><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-4"><label for="wAlloc">Allocation changes need approval above (%)</label><input id="wAlloc" type="number" class="form-control" min="5" max="100"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-4"><label for="wRecon">Reconciliation tolerance (%)</label><input id="wRecon" type="number" class="form-control" min="0" max="10" step="0.5"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-4"><label for="wMargin">Minimum margin (%)</label><input id="wMargin" type="number" class="form-control" min="0" max="80"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-4"><label for="wReject">Client rejection threshold (%)</label><input id="wReject" type="number" class="form-control" min="1" max="25" step="0.5"><div class="invalid-feedback"></div></div>
                                <div class="form-group col-md-4"><label for="wInvoice">Remind about unpaid invoices (days before due)</label><input id="wInvoice" type="number" class="form-control" min="1" max="30"><div class="invalid-feedback"></div></div>
                            </div>
                            <div class="form-row mt-2">
                                <div class="form-group col-md-8 mb-0"><label for="modulesReason">Reason for the change</label><input id="modulesReason" class="form-control" maxlength="200"><div class="invalid-feedback">Give a reason.</div></div>
                                <div class="form-group col-md-4 mb-0 d-flex align-items-end">
                                    <button type="button" class="btn btn-light-custom mr-2 js-undo" data-area="modules">Undo Changes</button>
                                    <button type="button" class="btn btn-primary border-radius js-save" data-area="modules"><i class="fas fa-save"></i> Save</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneHistory">
                        <div class="p-3">
                            <div class="d-flex justify-content-end mb-2">
                                <select id="histArea" class="custom-select custom-select-sm w-auto"><option value=""> All Areas </option></select>
                            </div>
                            <div class="table-responsive">
                                <table id="histTable" class="table custom-table fin-table mb-0">
                                    <thead><tr><th>When</th><th>Who</th><th>Area</th><th>Change</th><th>Reason</th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- ALERT RULE MODAL -->
    <div class="modal fade" id="ruleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="rTitle">Alert Rule</h5>
                        <small class="text-muted" id="rSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="rErrors"></div>
                    <p class="small" id="rDesc"></p>
                    <div class="form-row">
                        <div class="form-group col-md-4"><label for="rThreshold" id="rThresholdLabel">Threshold</label><input id="rThreshold" type="number" class="form-control" step="any"></div>
                        <div class="form-group col-md-4"><label for="rWindow">Measured over</label><select id="rWindow" class="custom-select"></select></div>
                        <div class="form-group col-md-4"><label for="rSev">Severity</label><select id="rSev" class="custom-select"><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></div>
                        <div class="form-group col-md-6"><label>Sent to</label><div id="rTeams"></div></div>
                        <div class="form-group col-md-6"><label>Channels</label><div id="rChannels"></div></div>
                        <div class="form-group col-md-6"><label for="rCool">Do not raise again for the same entity within (minutes)</label><input id="rCool" type="number" class="form-control" min="0" max="10080"></div>
                        <div class="form-group col-md-6"><div class="custom-control custom-switch mt-4"><input type="checkbox" class="custom-control-input" id="rActive"><label class="custom-control-label" for="rActive">Rule is on</label></div></div>
                    </div>
                    <div class="small text-muted" id="rPreview"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="rHistoryLink"><i class="fas fa-history"></i> Alert History</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="rApply"><i class="fas fa-check"></i> Apply</button>
                </div>
            </div>
        </div>
    </div>

    <!-- MASTER DATA VALUE MODAL -->
    <div class="modal fade" id="valModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="vTitle">Value</h5>
                        <small class="text-muted" id="vSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="vErrors"></div>
                    <div class="form-row">
                        <div class="form-group col-md-4"><label for="vCode">Code</label><input id="vCode" class="form-control text-uppercase" maxlength="20"></div>
                        <div class="form-group col-md-8"><label for="vName">Name</label><input id="vName" class="form-control" maxlength="80"></div>
                        <div class="form-group col-12" id="vExtraGroup"><label for="vExtra" id="vExtraLabel">Details</label><input id="vExtra" class="form-control" maxlength="120"></div>
                        <div class="form-group col-12 mb-0"><label for="vReason">Reason</label><input id="vReason" class="form-control" maxlength="200"></div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="vSave"><i class="fas fa-save"></i> Save</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You';

            /* =====================================================
            SETTINGS (PRD 11.18 General System Settings, 11.17 Login & Security, 11.19 Notification Channels, Feature Configuration)
            In production: GET /api/settings. Values here match what the other pages use.
            ===================================================== */
            var SET = {
                general: { gName: 'HBG Connect', gTz: 'Asia/Kolkata', gLang: 'en', gDate: 'MMM d, yyyy', gTime: '24', gNum: 'en-US', gWeek: 'Monday', gCur: 'USD', gFy: '4', gRet: 7, gIdle: 15 },
                security: { sIdle: 30, sMax: 12, sLock: 5, sLockFor: 'admin', sPwLen: 14, sPwExp: 0, sMfa: 'all', sInvite: 7, sReview: 90, sReviewWarn: 14, sSso: 'hbgknowledge.com', sExt: 'nexadev.io', sBreach: true, sConc: true },
                notify: { nFrom: 'alerts@hbgknowledge.com', nDigest: '08:30', nQuietFrom: '21:00', nQuietTo: '07:00', nEscCrit: 30, nEscHigh: 120, nInapp: true, nEmail: true },
                modules: { wActivate: 'none', wAlloc: 20, wRecon: 2, wMargin: 30, wReject: 5, wInvoice: 5 }
            };
            var AREAS = { general: 'General', security: 'Security & Sign-in', notify: 'Notifications & Alert Rules', modules: 'Modules & Workflows', master: 'Master Data' };
            var LABEL = {}; /* filled from the form labels */
            var RULES_BY_FIELD = { wMargin: 'AR-17', wReject: 'AR-12' };
            var TEAMS = ['Integration Team', 'Project Managers', 'Supply Owners', 'Finance', 'Account Owners', 'Operations Leads'];
            var CHANNELS = [['In-app', true], ['Email', true], ['Slack', false], ['Microsoft Teams', false]];
            /* [id, type, rule, what it measures, threshold, unit, window, severity, teams, channels, cooldown minutes, active] */
            var RULES = [
                ['AR-01', 'API', 'Failure rate over 5% on an endpoint', 'Share of calls to one endpoint that fail', 5, '%', '15 minutes', 'Critical', ['Integration Team'], ['In-app', 'Email'], 60, true],
                ['AR-02', 'API', 'Latency over 1.5 seconds at the 95th percentile', 'p95 response time of an integration', 1.5, 's', '30 minutes', 'High', ['Integration Team'], ['In-app', 'Email'], 120, true],
                ['AR-03', 'API', 'Rate limit responses (429)', 'Share of calls a partner rate limits', 2, '%', '1 hour', 'Medium', ['Integration Team'], ['In-app'], 240, true],
                ['AR-04', 'API', 'Webhook failures over 5%', 'Share of webhook or postback deliveries that fail', 5, '%', '1 hour', 'High', ['Integration Team'], ['In-app', 'Email'], 240, true],
                ['AR-05', 'API', 'Authentication failure', 'Calls rejected with 401 or 403', 1, 'calls', '5 minutes', 'Critical', ['Integration Team'], ['In-app', 'Email'], 60, true],
                ['AR-06', 'Project', 'Delivery at risk', 'Completes expected by the end date, as a share of target', 100, '% of target', '1 day', 'High', ['Project Managers', 'Account Owners'], ['In-app', 'Email'], 1440, true],
                ['AR-07', 'Project', 'Low conversion', 'Completes per start over the last 200 starts', 10, '%', '200 starts', 'Medium', ['Project Managers'], ['In-app'], 720, true],
                ['AR-08', 'Project', 'Project end date in 7 days', 'Days left on a survey that is not complete', 7, 'days', '1 day', 'Low', ['Project Managers'], ['In-app'], 1440, true],
                ['AR-09', 'Quota', 'Quota nearing full (90%)', 'Completes in a quota cell, as a share of its target', 90, '%', 'live', 'Medium', ['Project Managers'], ['In-app'], 1440, true],
                ['AR-10', 'Quota', 'Quota full', 'A full cell still receiving respondents', 100, '%', 'live', 'High', ['Project Managers', 'Supply Owners'], ['In-app', 'Email'], 60, true],
                ['AR-11', 'Quota', 'Quota sync failure', 'Minutes since quota counts last synced with the client', 30, 'minutes', 'live', 'High', ['Integration Team', 'Project Managers'], ['In-app', 'Email'], 60, true],
                ['AR-12', 'Supplier', 'Client rejection over 5%', 'Share of a supplier\'s completes the client rejects', 5, '%', '7 days', 'High', ['Supply Owners'], ['In-app', 'Email'], 1440, true],
                ['AR-13', 'Supplier', 'Fraud signals spike', 'Fraud flags against the hourly average', 3, 'x average', '1 hour', 'Critical', ['Supply Owners'], ['In-app', 'Email'], 120, true],
                ['AR-14', 'Supplier', 'Traffic spike over 3x', 'Starts against the hourly average', 3, 'x average', '1 hour', 'Medium', ['Supply Owners'], ['In-app'], 240, true],
                ['AR-15', 'Supplier', 'Quality score drop', 'Fall in the supplier quality score', 10, 'points', '7 days', 'Medium', ['Supply Owners'], ['In-app'], 1440, true],
                ['AR-16', 'Financial', 'Reconciliation mismatch', 'Difference between client and HBG complete counts', 2, '%', 'each reconciliation', 'High', ['Finance'], ['In-app', 'Email'], 1440, true],
                ['AR-17', 'Financial', 'Margin under 30%', 'Margin on a client, month to date', 30, '%', 'month to date', 'Medium', ['Finance', 'Account Owners'], ['In-app', 'Email'], 1440, true],
                ['AR-18', 'Financial', 'Supplier invoice missing', 'Days after month close without a supplier invoice', 3, 'days', 'month close', 'Medium', ['Finance'], ['Email'], 1440, true],
                ['AR-19', 'API', 'Endpoint downtime', 'Minutes an endpoint returns no successful call', 10, 'minutes', 'live', 'Critical', ['Integration Team'], ['In-app', 'Email'], 60, false]
            ].map(function(r) { return { id: r[0], type: r[1], name: r[2], what: r[3], th: r[4], unit: r[5], win: r[6], sev: r[7], teams: r[8], ch: r[9], cool: r[10], active: r[11] }; });
            var WINDOWS = ['5 minutes', '15 minutes', '30 minutes', '1 hour', '1 day', '7 days', '200 starts', 'live', 'each reconciliation', 'month to date', 'month close'];

            /* Master data (PRD 11.18). [code, name, details, used by, active] */
            var MASTERS = [
                ['country', 'Country Master', 'ISO country codes used for targeting, partners and reporting.', 'Region', [['US', 'United States', 'North America', 412, true], ['CA', 'Canada', 'North America', 96, true], ['GB', 'United Kingdom', 'Europe', 288, true], ['DE', 'Germany', 'Europe', 174, true], ['FR', 'France', 'Europe', 121, true], ['NL', 'Netherlands', 'Europe', 44, true], ['SE', 'Sweden', 'Europe', 18, true], ['IN', 'India', 'APAC', 133, true], ['SG', 'Singapore', 'APAC', 22, true], ['AU', 'Australia', 'APAC', 61, true], ['JP', 'Japan', 'APAC', 39, true], ['MX', 'Mexico', 'Latin America', 57, true], ['BR', 'Brazil', 'Latin America', 48, true], ['RU', 'Russia', 'Europe', 0, false]]],
                ['language', 'Language Master', 'Survey and respondent languages.', 'Locale', [['EN', 'English', 'en-US, en-GB', 702, true], ['DE', 'German', 'de-DE', 166, true], ['FR', 'French', 'fr-FR, fr-CA', 140, true], ['ES', 'Spanish', 'es-MX, es-ES', 88, true], ['PT', 'Portuguese', 'pt-BR', 47, true], ['NL', 'Dutch', 'nl-NL', 31, true], ['SV', 'Swedish', 'sv-SE', 14, true], ['JA', 'Japanese', 'ja-JP', 39, true], ['HI', 'Hindi', 'hi-IN', 26, true]]],
                ['currency', 'Currency Master', 'Currencies for CPI, invoices and payments. Rates come from the finance feed daily.', 'Symbol', [['USD', 'US Dollar', '$', 1204, true], ['EUR', 'Euro', '€', 233, true], ['GBP', 'British Pound', '£', 198, true], ['INR', 'Indian Rupee', '₹', 61, true], ['AUD', 'Australian Dollar', 'A$', 12, true], ['CAD', 'Canadian Dollar', 'C$', 0, false]]],
                ['status', 'Status Master', 'HBG respondent outcomes that partner statuses map to.', 'Counts as', [['COMPLETE', 'Complete', 'Billable', 38610, true], ['TERMINATE', 'Terminate (screened out)', 'Not billable', 61204, true], ['QUOTA_FULL', 'Quota full', 'Not billable', 9912, true], ['SECURITY', 'Security terminate', 'Not billable, quality event', 3406, true], ['DROP', 'Dropped out', 'Not billable', 14120, true], ['IN_PROGRESS', 'In progress', 'Open session', 410, true]]],
                ['term', 'Termination Reason Master', 'Why a respondent was terminated. Partner reasons map to these.', 'Group', [['SCREENER', 'Did not qualify', 'Screener', 48002, true], ['OVERQUOTA', 'Quota cell full', 'Quota', 9912, true], ['SPEEDER', 'Speeding', 'Quality', 1410, true], ['STRAIGHTLINE', 'Straight-lining', 'Quality', 802, true], ['DUPLICATE', 'Duplicate respondent', 'Security', 1185, true], ['VPN', 'VPN or proxy', 'Security', 640, true], ['GEO', 'Location mismatch', 'Security', 371, true], ['OPENEND', 'Poor open-ended answers', 'Quality', 0, false]]],
                ['suptype', 'Supplier Type Master', 'PRD 10.4 supplier types.', 'Notes', [['API', 'API Supplier', '', 2, true], ['PANEL', 'Panel Provider', '', 4, true], ['AFFILIATE', 'Affiliate', '', 1, true], ['PUBLISHER', 'Publisher', '', 1, true], ['SAMPLE', 'Sample Provider', '', 2, true], ['NETWORK', 'Network Partner', '', 1, true], ['OWNED', 'HBG-Owned Panel', '', 1, true], ['OTHER', 'Other Approved Source', '', 0, true]]],
                ['clitype', 'Client Type Master', 'PRD 10.3 client types.', 'Notes', [['MARKET', 'Sample marketplace', '', 3, true], ['PLATFORM', 'Research technology platform', '', 1, true], ['DIRECT', 'Direct research client', '', 1, true], ['AGENCY', 'Research agency', '', 1, true]]],
                ['projtype', 'Project Type Master', 'Kinds of research project.', 'Notes', [['CONSUMER', 'Consumer', '', 9, true], ['B2B', 'Business to business', '', 4, true], ['HEALTH', 'Healthcare', '', 1, true], ['TRACKER', 'Tracker / wave study', '', 2, true]]],
                ['survstatus', 'Survey Status Master', 'Survey lifecycle, as on Survey List.', 'Next allowed', [['DRAFT', 'Draft', 'Testing', 3, true], ['TESTING', 'Testing', 'Ready, Draft', 2, true], ['READY', 'Ready', 'Live', 1, true], ['LIVE', 'Live', 'Paused, Closed', 6, true], ['PAUSED', 'Paused', 'Live, Closed', 1, true], ['CLOSED', 'Closed', 'Archived', 4, true], ['ARCHIVED', 'Archived', '-', 2, true]]],
                ['inttype', 'Integration Type Master', 'How a partner connects.', 'Notes', [['DEMAND_API', 'Demand API', '', 5, true], ['SUPPLY_API', 'Supply API', '', 9, true], ['REDIRECT', 'Redirect links only', '', 2, true], ['FILE', 'File exchange (SFTP)', '', 0, false]]],
                ['device', 'Device Master', 'Respondent devices for targeting and reports.', 'Notes', [['DESKTOP', 'Desktop', '', 21340, true], ['MOBILE', 'Mobile', '', 15880, true], ['TABLET', 'Tablet', '', 1390, true]]],
                ['qrule', 'Quality Rule Types', 'Checks the quality and fraud pages run.', 'Page', [['SPEED', 'Speeding', 'Speeding Detection', 6, true], ['DUP', 'Duplicate device', 'Duplicate Detection', 4, true], ['VPN', 'VPN or proxy', 'Suspicious Activity', 3, true], ['GEO', 'Location mismatch', 'Suspicious Activity', 2, true], ['STRAIGHT', 'Straight-lining', 'Respondent Quality', 2, true], ['BLOCK', 'Blocklist match', 'Blocklist', 5, true]]]
            ].map(function(m) { return { key: m[0], name: m[1], desc: m[2], extra: m[3], values: m[4].map(function(v) { return { code: v[0], name: v[1], extra: v[2], used: v[3], active: v[4] }; }) }; });
            var BIG = [['Qualification Master', '1,284 questions', '../survey/targeting-qualifications.php'], ['Answer Master', '9,610 answers', '../survey/targeting-qualifications.php']];

            /* Modules (PRD 11.3 navigation). Availability: On, Beta (some roles), Off */
            var MODULES = [
                ['Dashboard', 'Executive and operations dashboards', 'On', 'Everyone', true], ['Partners', 'Clients, suppliers, onboarding', 'On', 'Everyone', false], ['Projects & Surveys', 'Surveys, quotas, targeting, allocation', 'On', 'Everyone', false],
                ['Routing & Allocation', 'Routing rules, traffic distribution', 'On', 'Everyone', false], ['API Management', 'Integrations, logs, health', 'On', 'Everyone', false], ['Quality & Security', 'Fraud, duplicates, blocklist', 'On', 'Everyone', false],
                ['Reports & Analytics', 'Client, supplier, API, finance reports, exports', 'On', 'Everyone', false], ['Finance', 'Reconciliation, invoices, payables', 'On', 'Everyone', false], ['Alerts & Exceptions', 'Alert Center, history, exceptions', 'On', 'Everyone', false],
                ['Administration', 'Users, roles, settings, audit', 'On', 'Everyone', true], ['Traffic & Operations', 'Sessions, transactions, routing history', 'Beta', 'System Administrator, Quality Analyst', false],
                ['Documentation Hub', 'API docs, mapping documents, test evidence', 'Off', '-', false], ['CRM', 'Future HBG CRM (PRD 5.13)', 'Off', '-', false]
            ].map(function(m) { return { name: m[0], pages: m[1], avail: m[2], who: m[3], locked: m[4] }; });

            var HISTORY = [
                ['2026-06-02 10:00', 'Vikram Nair', 'Security & Sign-in', 'Minimum password length 12 to 14; blocked breached passwords', 'Security review'],
                ['2026-07-14 11:00', 'Sanjay Mehta', 'Modules & Workflows', 'Allocation changes need approval above 30% to 20%', 'Too many large allocation swings in Q2'],
                ['2026-08-20 15:10', 'Anita Sharma', 'Modules & Workflows', 'Minimum margin 25% to 30%', 'FY27 commercial targets'],
                ['2026-08-20 15:12', 'Anita Sharma', 'Notifications & Alert Rules', 'Margin under 25% renamed to Margin under 30%, threshold 25 to 30', 'Follows the minimum margin change'],
                ['2026-09-01 09:30', 'Vikram Nair', 'Master Data', 'Deactivated Russia (RU) in Country Master', 'Sanctions policy'],
                ['2026-09-14 16:30', 'Pooja Reddy', 'General', 'Keep resolved alerts in Critical Alerts 3 to 7 days', 'Owners wanted a week to review'],
                ['2026-10-02 12:00', 'Kiran Patel', 'Notifications & Alert Rules', 'Fraud signals spike severity High to Critical', 'Rewards Republic review'],
                ['2026-10-16 10:40', 'Neha Rao', 'Notifications & Alert Rules', 'Added Endpoint downtime (off until thresholds are agreed)', 'PRD 11.19 API downtime alert']
            ];
            var ORIG = JSON.parse(JSON.stringify(SET)), ORIG_RULES = JSON.parse(JSON.stringify(RULES));

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : fmtDay(d).replace(', ' + TODAY.slice(0, 4), '')) + ', ' + ts.slice(11); }
            function nowStamp() { return TODAY + ' ' + NOW; }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
            var SEV_CLASS = { 'Critical': 'survey-closed', 'High': 'survey-paused', 'Medium': 'survey-testing', 'Low': 'survey-archived' };
            function record(area, change, reason) { HISTORY.push([nowStamp(), USER, AREAS[area] || area, change, reason]); renderHistory(); }

            /* Option lists */
            var TZ = [['Asia/Kolkata', 'India (IST, UTC+5:30)'], ['Europe/London', 'London (GMT/BST)'], ['America/New_York', 'New York (ET)'], ['Europe/Berlin', 'Berlin (CET)'], ['Asia/Singapore', 'Singapore (SGT)'], ['UTC', 'UTC']];
            TZ.forEach(function(t) { $('#gTz').append(new Option(t[1], t[0])); });
            MASTERS[1].values.forEach(function(v) { $('#gLang').append(new Option(v.name, v.code.toLowerCase())); });
            MASTERS[2].values.filter(function(v) { return v.active; }).forEach(function(v) { $('#gCur').append(new Option(v.code + ' · ' + v.name, v.code)); });
            ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].forEach(function(m, i) { $('#gFy').append(new Option(m, String(i + 1))); });
            WINDOWS.forEach(function(w) { $('#rWindow').append(new Option(w, w)); });
            ['API', 'Project', 'Quota', 'Supplier', 'Financial'].forEach(function(t) { $('#ruleType').append(new Option(t, t)); });
            Object.keys(AREAS).forEach(function(a) { $('#histArea').append(new Option(AREAS[a], AREAS[a])); });
            $('[id^=g], [id^=s], [id^=n], [id^=w]').each(function() { var l = $('label[for=' + this.id + ']').first().text(); if (l) { LABEL[this.id] = l; } });
            $('#dataStamp').text('Platform-wide configuration, master data and alert rules. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');

            /* =====================================================
            FORMS: fill, read, compare
            ===================================================== */
            function fill(area) {
                Object.keys(SET[area]).forEach(function(k) { var el = $('#' + k); if (el.is(':checkbox')) { el.prop('checked', SET[area][k]); } else { el.val(SET[area][k]); } });
                $('#' + area + 'Reason').val('').removeClass('is-invalid'); $('#' + area + 'Errors').addClass('d-none'); $('#pane' + paneOf(area) + ' .is-invalid').removeClass('is-invalid');
                if (area === 'general') { preview(); }
            }
            function paneOf(area) { return { general: 'General', security: 'Security', notify: 'Notify', modules: 'Modules' }[area]; }
            function read(area) {
                var out = {};
                Object.keys(SET[area]).forEach(function(k) { var el = $('#' + k), v = SET[area][k]; out[k] = el.is(':checkbox') ? el.is(':checked') : (typeof v === 'number' ? (el.val() === '' ? NaN : +el.val()) : $.trim(el.val())); });
                return out;
            }
            function show(v, k) {
                if (typeof v === 'boolean') { return v ? 'on' : 'off'; }
                var opt = $('#' + k + ' option').filter(function() { return this.value === String(v); });
                return opt.length ? opt.text() : String(v);
            }
            function diff(area, next) { return Object.keys(next).filter(function(k) { return String(next[k]) !== String(SET[area][k]); }).map(function(k) { return LABEL[k] + ' ' + show(SET[area][k], k) + ' to ' + show(next[k], k); }); }
            function bad(id, msg) { $('#' + id).addClass('is-invalid').siblings('.invalid-feedback').text(msg); return msg; }
            function range(errs, f, id, lo, hi) { if (!(f[id] >= lo && f[id] <= hi)) { errs.push(bad(id, LABEL[id] + ' must be ' + lo + ' to ' + hi + '.')); } }
            function domains(v) { return v.split(/[\s,]+/).filter(Boolean); }
            var VALIDATE = {
                general: function(f, e) {
                    if (!f.gName) { e.push(bad('gName', 'Enter a platform name.')); }
                    range(e, f, 'gRet', 1, 30); range(e, f, 'gIdle', 1, 120);
                },
                security: function(f, e) {
                    range(e, f, 'sIdle', 5, 480); range(e, f, 'sMax', 1, 24); range(e, f, 'sLock', 3, 10); range(e, f, 'sPwLen', 12, 64); range(e, f, 'sInvite', 1, 30); range(e, f, 'sReview', 30, 365); range(e, f, 'sReviewWarn', 1, 60);
                    if (!(f.sPwExp === 0 || (f.sPwExp >= 30 && f.sPwExp <= 365))) { e.push(bad('sPwExp', 'Password expiry must be 0 (never) or 30 to 365 days.')); }
                    if (f.sMax * 60 < f.sIdle) { e.push(bad('sMax', 'The longest session cannot be shorter than the inactivity timeout.')); }
                    if (f.sReviewWarn >= f.sReview) { e.push(bad('sReviewWarn', 'Must be shorter than the review cycle.')); }
                    var re = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i, sso = domains(f.sSso), ext = domains(f.sExt);
                    if (!sso.length) { e.push(bad('sSso', 'At least one single sign-on domain is needed.')); }
                    sso.concat(ext).forEach(function(d) { if (!re.test(d)) { e.push(bad(sso.indexOf(d) > -1 ? 'sSso' : 'sExt', '"' + d + '" is not a valid domain.')); } });
                    if (sso.indexOf('hbgknowledge.com') < 0) { e.push(bad('sSso', 'hbgknowledge.com must stay on single sign-on, or HBG staff could not sign in.')); }
                    ext.forEach(function(d) { if (sso.indexOf(d) > -1) { e.push(bad('sExt', d + ' is already a single sign-on domain.')); } });
                    if (['gmail.com', 'outlook.com', 'yahoo.com', 'hotmail.com'].some(function(d) { return ext.indexOf(d) > -1; })) { e.push(bad('sExt', 'Personal email domains cannot be allowed.')); }
                },
                notify: function(f, e) {
                    if (!/^[^\s@]+@hbgknowledge\.com$/.test(f.nFrom)) { e.push(bad('nFrom', 'Use an @hbgknowledge.com address so emails pass SPF and DKIM.')); }
                    ['nDigest', 'nQuietFrom', 'nQuietTo'].forEach(function(k) { if (!/^\d{2}:\d{2}$/.test(f[k])) { e.push(bad(k, 'Enter a time.')); } });
                    if (f.nQuietFrom === f.nQuietTo) { e.push(bad('nQuietTo', 'Quiet hours need a start and end that differ.')); }
                    range(e, f, 'nEscCrit', 5, 240); range(e, f, 'nEscHigh', 15, 1440);
                    if (f.nEscHigh <= f.nEscCrit) { e.push(bad('nEscHigh', 'High should escalate later than Critical.')); }
                    if (!f.nEmail && RULES.some(function(r) { return r.active && r.ch.length === 1 && r.ch[0] === 'Email'; })) { e.push(bad('nEmail', 'Supplier invoice missing only notifies by email. Add in-app to it before switching email off.')); }
                },
                modules: function(f, e) {
                    range(e, f, 'wAlloc', 5, 100); range(e, f, 'wRecon', 0, 10); range(e, f, 'wMargin', 0, 80); range(e, f, 'wReject', 1, 25); range(e, f, 'wInvoice', 1, 30);
                }
            };
            $('.js-undo').on('click', function() { var a = $(this).data('area'); fill(a); if (a === 'notify') { RULES = JSON.parse(JSON.stringify(ORIG_RULES)); renderRules(); } if (a === 'modules') { MODULES.forEach(function(m) { m.avail = m.saved || m.avail; }); renderModules(); } });
            $('.js-save').on('click', function() {
                var a = $(this).data('area'), f = read(a), errs = [], reason = $.trim($('#' + a + 'Reason').val());
                $('#pane' + paneOf(a) + ' .is-invalid').removeClass('is-invalid');
                VALIDATE[a](f, errs);
                var ch = diff(a, f), extra = [];
                if (a === 'notify') { extra = ruleChanges(); }
                if (a === 'modules') { extra = moduleChanges(); errs = errs.concat(moduleErrors()); }
                if (!errs.length && !ch.length && !extra.length) { errs.push('Nothing has changed.'); }
                if (!errs.length && !reason) { errs.push(bad(a + 'Reason', 'Give a reason.')); }
                if (!errs.length && a === 'security' && (f.sLock > SET.security.sLock || f.sPwLen < SET.security.sPwLen || f.sIdle > SET.security.sIdle * 2 || f.sMfa !== SET.security.sMfa) && !window.confirm('This makes sign-in less strict for everyone. Save anyway?')) { return; }
                if (errs.length) { $('#' + a + 'Errors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                $('#' + a + 'Errors').addClass('d-none');
                /* Linked settings: the minimum margin and rejection threshold also drive alert rules */
                Object.keys(RULES_BY_FIELD).forEach(function(k) {
                    if (a === 'modules' && f[k] !== SET.modules[k]) {
                        var r = RULES.filter(function(x) { return x.id === RULES_BY_FIELD[k]; })[0], old = r.name;
                        r.th = f[k]; r.name = r.name.replace(/\d+(\.\d+)?%/, f[k] + '%');
                        ORIG_RULES = JSON.parse(JSON.stringify(RULES));
                        extra.push('Alert rule "' + old + '" now "' + r.name + '"');
                    }
                });
                SET[a] = f; ORIG[a] = JSON.parse(JSON.stringify(f));
                if (a === 'notify') { ORIG_RULES = JSON.parse(JSON.stringify(RULES)); }
                if (a === 'modules') { MODULES.forEach(function(m) { m.saved = m.avail; }); }
                record(a, ch.concat(extra).join('; '), reason);
                fill(a); renderAll();
            });

            /* General: live preview of the formats */
            function preview() {
                var f = read('general'), d = new Date(Date.UTC(2026, 9, 19, 8, 30));
                var tz = f.gTz, parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: f.gTime === '12' }).formatToParts(d), P = {};
                parts.forEach(function(p) { P[p.type] = p.value; });
                var mm = String(new Date(d.toLocaleString('en-US', { timeZone: tz })).getMonth() + 1).padStart(2, '0'), dd = String(P.day).padStart(2, '0');
                var date = { 'MMM d, yyyy': P.month + ' ' + P.day + ', ' + P.year, 'dd/MM/yyyy': dd + '/' + mm + '/' + P.year, 'MM/dd/yyyy': mm + '/' + dd + '/' + P.year, 'yyyy-MM-dd': P.year + '-' + mm + '-' + dd }[f.gDate];
                var time = P.hour.padStart(f.gTime === '12' ? 1 : 2, '0') + ':' + P.minute + (P.dayPeriod ? ' ' + P.dayPeriod : '');
                var money = new Intl.NumberFormat(f.gNum, { style: 'currency', currency: f.gCur }).format(1234567.89);
                var M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], fy = +f.gFy;
                var items = [['08:30 UTC shows as', date + ', ' + time], ['Numbers and money', money], ['Week starts', f.gWeek], ['Financial year', M[fy - 1] + ' to ' + M[(fy + 10) % 12]]];
                $('#gPreview').html(items.map(function(x) { return '<div><span>' + x[0] + ' : </span><b> ' + esc(x[1]) + '</b></div>'; }).join(''));
            }
            $('#paneGeneral').on('change input', 'input, select', preview);

            /* =====================================================
            ALERT RULES
            ===================================================== */
            function thText(r) { return (r.unit.indexOf('x') === 0 ? r.th + r.unit.replace(' average', '') + ' average' : r.th + (r.unit === '%' || r.unit === 's' ? '' : ' ') + r.unit); }
            function renderRules() {
                var t = $('#ruleType').val();
                $('#ruleTable tbody').html(RULES.filter(function(r) { return !t || r.type === t; }).map(function(r) {
                    return '<tr><td><span class="fin-name clickable js-rule" data-id="' + r.id + '">' + esc(r.name) + '</span><span class="sub-value">' + r.id + ' · ' + r.type + ' · ' + esc(r.what) + '</span></td>' +
                        '<td><span class="small">' + esc(thText(r)) + '</span><span class="sub-value">over ' + esc(r.win) + '</span></td><td>' + badge(SEV_CLASS[r.sev], r.sev) + '</td>' +
                        '<td class="small">' + esc(r.teams.join(', ')) + '</td><td class="small">' + esc(r.ch.join(', ')) + '</td>' +
                        '<td>' + badge(r.active ? 'survey-live' : 'survey-archived', r.active ? 'On' : 'Off') + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-rule" data-id="' + r.id + '"><i class="fas fa-edit"></i> Edit</button>' +
                        '<button type="button" class="dropdown-item js-rtoggle" data-id="' + r.id + '"><i class="fas fa-power-off"></i> ' + (r.active ? 'Switch Off' : 'Switch On') + '</button>' +
                        '<a class="dropdown-item" href="../alerts/alert-history.php?rule=' + encodeURIComponent(r.name) + '"><i class="fas fa-history"></i> Alert History</a></div></div></td></tr>';
                }).join(''));
                renderSummary();
            }
            $('#ruleType').on('change', renderRules);
            function byRule(id) { return RULES.filter(function(r) { return r.id === id; })[0]; }
            function ruleChanges() {
                var out = [];
                RULES.forEach(function(r) {
                    var o = ORIG_RULES.filter(function(x) { return x.id === r.id; })[0], c = [];
                    if (o.th !== r.th) { c.push('threshold ' + o.th + ' to ' + r.th); } if (o.win !== r.win) { c.push('window ' + o.win + ' to ' + r.win); } if (o.sev !== r.sev) { c.push('severity ' + o.sev + ' to ' + r.sev); }
                    if (o.teams.join() !== r.teams.join()) { c.push('sent to ' + r.teams.join(', ')); } if (o.ch.join() !== r.ch.join()) { c.push('channels ' + r.ch.join(', ')); } if (o.cool !== r.cool) { c.push('repeat wait ' + r.cool + ' min'); } if (o.active !== r.active) { c.push(r.active ? 'switched on' : 'switched off'); }
                    if (c.length) { out.push(o.name + ': ' + c.join(', ')); }
                });
                return out;
            }
            var ruleEditing = null;
            function openRule(r) {
                ruleEditing = r;
                $('#rErrors').addClass('d-none'); $('#rTitle').text(r.name); $('#rSub').text(r.id + ' · ' + r.type + ' alert'); $('#rDesc').text('Measures: ' + r.what + '.');
                $('#rThresholdLabel').text('Threshold (' + r.unit + ')'); $('#rThreshold').val(r.th); $('#rWindow').val(r.win); $('#rSev').val(r.sev); $('#rCool').val(r.cool); $('#rActive').prop('checked', r.active);
                $('#rTeams').html(TEAMS.map(function(t, i) { return '<div class="custom-control custom-checkbox small"><input type="checkbox" class="custom-control-input js-rteam" id="rt-' + i + '" value="' + t + '"' + (r.teams.indexOf(t) > -1 ? ' checked' : '') + '><label class="custom-control-label" for="rt-' + i + '">' + t + '</label></div>'; }).join(''));
                $('#rChannels').html(CHANNELS.map(function(c, i) { return '<div class="custom-control custom-checkbox small"><input type="checkbox" class="custom-control-input js-rch" id="rc-' + i + '" value="' + c[0] + '"' + (r.ch.indexOf(c[0]) > -1 ? ' checked' : '') + (c[1] ? '' : ' disabled') + '><label class="custom-control-label" for="rc-' + i + '">' + c[0] + (c[1] ? '' : ' (not approved yet)') + '</label></div>'; }).join(''));
                var link = r.id === 'AR-17' ? 'wMargin' : (r.id === 'AR-12' ? 'wReject' : '');
                $('#rThreshold').prop('disabled', !!link); $('#rPreview').text(link ? 'This threshold follows "' + LABEL[link] + '" in Modules & Workflows. Change it there.' : 'Applied with Save on the Notifications tab.');
                $('#ruleModal').modal('show');
            }
            $('#rApply').on('click', function() {
                var r = ruleEditing, th = +$('#rThreshold').val(), teams = $('.js-rteam:checked').map(function() { return this.value; }).get(), ch = $('.js-rch:checked').map(function() { return this.value; }).get(), cool = +$('#rCool').val(), errs = [];
                if ($('#rThreshold').val() === '' || !(th > 0)) { errs.push('The threshold must be above 0.'); }
                if (r.unit.indexOf('%') === 0 && th > 100) { errs.push('A percentage cannot be over 100.'); }
                if (!teams.length) { errs.push('Send the rule to at least one team.'); }
                if (!ch.length) { errs.push('Choose at least one channel.'); }
                if ($('#rSev').val() === 'Critical' && ch.indexOf('Email') < 0) { errs.push('Critical rules must also send email.'); }
                if (ch.indexOf('Email') > -1 && !SET.notify.nEmail) { errs.push('Email notifications are switched off for the platform.'); }
                if (!(cool >= 0 && cool <= 10080)) { errs.push('The repeat wait must be 0 to 10080 minutes.'); }
                if (errs.length) { $('#rErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                $.extend(r, { th: th, win: $('#rWindow').val(), sev: $('#rSev').val(), teams: teams, ch: ch, cool: cool, active: $('#rActive').is(':checked') });
                $('#ruleModal').modal('hide'); renderRules(); pendingNote('notify');
            });
            function pendingNote(a) { var n = a === 'notify' ? ruleChanges().length : moduleChanges().length; $('#' + a + 'Errors').removeClass('d-none alert-danger').addClass('alert-warning').text(plural(n, 'unsaved change') + '. Give a reason and save to apply.'); if (!n) { $('#' + a + 'Errors').addClass('d-none'); } }
            $('#ruleTable').on('click', '.js-rule', function() { openRule(byRule($(this).data('id'))); });
            $('#ruleTable').on('click', '.js-rtoggle', function() { var r = byRule($(this).data('id')); r.active = !r.active; renderRules(); pendingNote('notify'); });
            $('#rHistoryLink').on('click', function() { window.location.href = '../alerts/alert-history.php?rule=' + encodeURIComponent(ruleEditing.name); });
            $('.js-save').on('click', function() { $('#' + $(this).data('area') + 'Errors').removeClass('alert-warning').addClass('alert-danger'); });

            /* =====================================================
            MASTER DATA. Values in use are deactivated, never deleted
            ===================================================== */
            var master = MASTERS[0], valEditing = null;
            function renderMasterList() {
                $('#masterList').html(MASTERS.map(function(m) { return '<li class="clickable js-master' + (m === master ? ' font-weight-bold' : '') + '" data-key="' + m.key + '">' + esc(m.name) + '<span class="fh-meta">' + plural(m.values.filter(function(v) { return v.active; }).length, 'active value') + '</span></li>'; }).join('') +
                    BIG.map(function(b) { return '<li><a href="' + b[2] + '">' + b[0] + '</a><span class="fh-meta">' + b[1] + ' · managed in Targeting</span></li>'; }).join(''));
            }
            function renderMaster() {
                var q = $.trim($('#mSearch').val()).toLowerCase();
                $('#mTitle').text(master.name); $('#mDesc').text(master.desc); $('#mExtraHead').text(master.extra);
                $('#mTable tbody').html(master.values.filter(function(v) { return !q || (v.code + ' ' + v.name + ' ' + v.extra).toLowerCase().indexOf(q) > -1; }).map(function(v, i) {
                    var idx = master.values.indexOf(v);
                    return '<tr><td><span class="fin-name">' + esc(v.code) + '</span></td><td class="small">' + esc(v.name) + '</td><td class="small">' + esc(v.extra || '-') + '</td><td class="num">' + v.used.toLocaleString() + '</td>' +
                        '<td>' + badge(v.active ? 'survey-live' : 'survey-archived', v.active ? 'Active' : 'Inactive') + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"><i class="fas fa-ellipsis-v"></i></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-vedit" data-i="' + idx + '"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> Edit</button>' +
                        '<button type="button" class="dropdown-item js-vtoggle" data-i="' + idx + '"><i class="fas fa-power-off"></i> ' + (v.active ? 'Deactivate' : 'Reactivate') + '</button>' +
                        (v.used === 0 ? '<button type="button" class="dropdown-item js-vdelete" data-i="' + idx + '"><i class="fas fa-trash"></i> Delete</button>' : '') + '</div></div></td></tr>';
                }).join('') || '<tr><td colspan="6" class="text-center text-muted small">No values match.</td></tr>');
                renderMasterList(); renderSummary();
            }
            $('#masterList').on('click', '.js-master', function() { master = MASTERS.filter(function(m) { return m.key === $(this).data('key'); }.bind(this))[0]; $('#mSearch').val(''); renderMaster(); });
            $('#mSearch').on('input', renderMaster);
            function openVal(v) {
                valEditing = v; $('#vErrors').addClass('d-none');
                $('#vTitle').text(v ? 'Edit ' + v.code : 'Add Value'); $('#vSub').text(master.name + (v && v.used ? ' · used by ' + v.used.toLocaleString() + ' records' : ''));
                $('#vCode').val(v ? v.code : '').prop('disabled', !!(v && v.used)); $('#vName').val(v ? v.name : ''); $('#vExtra').val(v ? v.extra : ''); $('#vExtraLabel').text(master.extra); $('#vReason').val('');
                $('#valModal').modal('show');
            }
            $('#mAdd').on('click', function() { openVal(null); });
            $('#mTable').on('click', '.js-vedit', function() { openVal(master.values[$(this).data('i')]); });
            $('#mTable').on('click', '.js-vtoggle', function() {
                var v = master.values[$(this).data('i')];
                if (v.active && master.key === 'currency' && v.code === SET.general.gCur) { window.alert(v.code + ' is the reporting currency. Change that in General first.'); return; }
                if (v.active && master.key === 'status' && v.code === 'COMPLETE') { window.alert('Complete is the billable outcome and cannot be switched off.'); return; }
                var reason = window.prompt((v.active ? 'Deactivate ' : 'Reactivate ') + v.code + (v.active && v.used ? '? ' + v.used.toLocaleString() + ' existing records keep it; it can no longer be chosen for new ones.' : '?') + ' Reason:');
                if (!reason) { return; }
                v.active = !v.active; record('master', (v.active ? 'Reactivated ' : 'Deactivated ') + v.name + ' (' + v.code + ') in ' + master.name, reason); renderMaster();
            });
            $('#mTable').on('click', '.js-vdelete', function() {
                var i = $(this).data('i'), v = master.values[i];
                if (!window.confirm('Delete ' + v.code + ' from ' + master.name + '? Nothing uses it.')) { return; }
                master.values.splice(i, 1); record('master', 'Deleted unused value ' + v.name + ' (' + v.code + ') from ' + master.name, 'Not in use'); renderMaster();
            });
            $('#vSave').on('click', function() {
                var code = $.trim($('#vCode').val()).toUpperCase(), name = $.trim($('#vName').val()), extra = $.trim($('#vExtra').val()), reason = $.trim($('#vReason').val()), v = valEditing, errs = [];
                if (!/^[A-Z0-9_]{2,20}$/.test(code)) { errs.push('The code must be 2 to 20 capital letters, digits or underscores.'); }
                if (master.key === 'country' && !/^[A-Z]{2}$/.test(code)) { errs.push('Country codes are 2 letters (ISO 3166).'); }
                if (master.key === 'currency' && !/^[A-Z]{3}$/.test(code)) { errs.push('Currency codes are 3 letters (ISO 4217).'); }
                if (master.values.some(function(x) { return x !== v && x.code === code; })) { errs.push('The code ' + code + ' already exists in ' + master.name + '.'); }
                if (master.values.some(function(x) { return x !== v && x.name.toLowerCase() === name.toLowerCase(); })) { errs.push('Another value already has this name.'); }
                if (!name) { errs.push('Enter a name.'); }
                if (!reason) { errs.push('Give a reason.'); }
                if (errs.length) { $('#vErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                if (v) { var c = []; if (v.code !== code) { c.push('code ' + v.code + ' to ' + code); } if (v.name !== name) { c.push('name to ' + name); } if (v.extra !== extra) { c.push(master.extra.toLowerCase() + ' to ' + (extra || '-')); } if (!c.length) { $('#valModal').modal('hide'); return; } $.extend(v, { code: code, name: name, extra: extra }); record('master', master.name + ' ' + code + ': ' + c.join(', '), reason); }
                else { master.values.push({ code: code, name: name, extra: extra, used: 0, active: true }); record('master', 'Added ' + name + ' (' + code + ') to ' + master.name, reason); }
                $('#valModal').modal('hide'); renderMaster();
            });

            /* =====================================================
            MODULES
            ===================================================== */
            MODULES.forEach(function(m) { m.saved = m.avail; });
            function renderModules() {
                $('#modTable tbody').html(MODULES.map(function(m, i) {
                    return '<tr><td><span class="fin-name">' + esc(m.name) + '</span>' + (m.locked ? '<span class="sub-value">always on</span>' : '') + '</td><td class="small">' + esc(m.pages) + '</td>' +
                        '<td><select class="custom-select custom-select-sm js-avail" data-i="' + i + '"' + (m.locked ? ' disabled' : '') + '>' + ['On', 'Beta', 'Off'].map(function(a) { return '<option' + (a === m.avail ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></td>' +
                        '<td class="small">' + (m.avail === 'On' ? 'Everyone with a role that allows it' : (m.avail === 'Beta' ? esc(m.who === '-' ? 'System Administrator' : m.who) : 'Hidden from the menu')) + '</td></tr>';
                }).join(''));
                renderSummary();
            }
            $('#modTable').on('change', '.js-avail', function() { var m = MODULES[$(this).data('i')]; m.avail = this.value; if (m.avail === 'Beta' && m.who === '-') { m.who = 'System Administrator'; } renderModules(); pendingNote('modules'); });
            function moduleChanges() { return MODULES.filter(function(m) { return m.avail !== m.saved; }).map(function(m) { return m.name + ' ' + m.saved + ' to ' + m.avail; }); }
            function moduleErrors() {
                var e = [];
                MODULES.forEach(function(m) {
                    if (m.saved !== 'Off' && m.avail === 'Off' && m.name === 'Alerts & Exceptions') { e.push('Alerts & Exceptions cannot be switched off while ' + RULES.filter(function(r) { return r.active; }).length + ' alert rules are on.'); }
                    if (m.saved !== 'Off' && m.avail === 'Off' && m.name === 'Finance' && $('#wRecon').val() !== '') { e.push('Finance cannot be switched off: reconciliation and invoices run from it.'); }
                    if (m.saved === 'Off' && m.avail !== 'Off' && (m.name === 'CRM' || m.name === 'Documentation Hub')) { e.push(m.name + ' is not built yet, so it cannot be switched on.'); }
                });
                return e;
            }

            /* =====================================================
            SUMMARY AND HISTORY
            ===================================================== */
            function renderSummary() {
                var tz = TZ.filter(function(t) { return t[0] === SET.general.gTz; })[0];
                $('#sumTz').text(tz[1].split(' (')[0]); $('#sumTzSub').text((tz[1].split('(')[1] || '').replace(')', '') + ' · ' + $('#gDate option[value="' + SET.general.gDate + '"]').text() + ', ' + (SET.general.gTime === '24' ? '24-hour' : '12-hour'));
                var on = RULES.filter(function(r) { return r.active; });
                $('#sumRules').text(on.length); $('#sumRulesSub').text('of ' + RULES.length + ' · ' + on.filter(function(r) { return r.sev === 'Critical'; }).length + ' critical · ' + (SET.notify.nEmail ? 'in-app and email' : 'in-app only'));
                var vals = 0, inact = 0; MASTERS.forEach(function(m) { m.values.forEach(function(v) { vals++; if (!v.active) { inact++; } }); });
                $('#sumMaster').text(vals); $('#sumMasterSub').text('in ' + MASTERS.length + ' lists · ' + inact + ' inactive');
                var mods = MODULES.filter(function(m) { return m.saved === 'On'; }).length;
                $('#sumMods').text(mods); $('#sumModsSub').text('of ' + MODULES.length + ' · ' + MODULES.filter(function(m) { return m.saved === 'Beta'; }).length + ' in beta · ' + MODULES.filter(function(m) { return m.saved === 'Off'; }).length + ' off');
            }
            function renderHistory() {
                var a = $('#histArea').val();
                $('#histTable tbody').html(HISTORY.filter(function(h) { return !a || h[2] === a; }).slice().reverse().map(function(h) {
                    return '<tr><td class="small text-nowrap">' + stamp(h[0]) + '</td><td class="small">' + esc(h[1]) + '</td><td class="small">' + esc(h[2]) + '</td><td class="small">' + esc(h[3]) + '</td><td class="small">' + esc(h[4]) + '</td></tr>';
                }).join(''));
            }
            $('#histArea').on('change', renderHistory);
            function renderAll() { renderRules(); renderMaster(); renderModules(); renderHistory(); renderSummary(); }
            $('.summary-card[data-tab]').on('click', function() { $('#setTabs a[href="#' + $(this).data('tab') + '"]').tab('show'); });
            $('#setTabs a').on('shown.bs.tab', function() { $('#exportCsv').toggle(['#paneNotify', '#paneMaster', '#paneHistory'].indexOf($(this).attr('href')) > -1); });

            $('#exportCsv').on('click', function() {
                var tab = $('#setTabs .nav-link.active').attr('href'), rows, name;
                if (tab === '#paneNotify') { rows = [['Rule ID', 'Type', 'Rule', 'Measures', 'Threshold', 'Unit', 'Window', 'Severity', 'Sent To', 'Channels', 'Repeat Wait (min)', 'On']]; RULES.forEach(function(r) { rows.push([r.id, r.type, r.name, r.what, r.th, r.unit, r.win, r.sev, r.teams.join('; '), r.ch.join('; '), r.cool, r.active ? 'Yes' : 'No']); }); name = 'alert-rules'; }
                else if (tab === '#paneMaster') { rows = [['List', 'Code', 'Name', 'Details', 'Used By', 'Active']]; MASTERS.forEach(function(m) { m.values.forEach(function(v) { rows.push([m.name, v.code, v.name, v.extra, v.used, v.active ? 'Yes' : 'No']); }); }); name = 'master-data'; }
                else { rows = [['When', 'Who', 'Area', 'Change', 'Reason']].concat(HISTORY); name = 'settings-history'; }
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-' + name + '-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?tab=security|notify|master|modules|history, ?master=currency, ?rule=AR-17 */
            Object.keys(SET).forEach(fill); renderAll(); $('#exportCsv').hide();
            var params = new URLSearchParams(window.location.search), tabs = { general: 'paneGeneral', security: 'paneSecurity', notify: 'paneNotify', master: 'paneMaster', modules: 'paneModules', history: 'paneHistory' };
            var mk = MASTERS.filter(function(m) { return m.key === params.get('master'); })[0];
            if (mk) { master = mk; renderMaster(); params.set('tab', 'master'); }
            if (byRule(params.get('rule'))) { params.set('tab', 'notify'); }
            if (tabs[params.get('tab')]) { $('#setTabs a[href="#' + tabs[params.get('tab')] + '"]').tab('show'); }
            if (byRule(params.get('rule'))) { openRule(byRule(params.get('rule'))); }
        });
    </script>

<?php include("../footer.php") ?>
