<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list admin-api">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-plug"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">API Settings</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-light-custom btn-sm mr-2" href="../reports/api-reports.php"><i class="fas fa-chart-line"></i> API Reports</a>
                        <a class="btn btn-primary border-radius btn-sm" href="../alerts/integration-failures.php"><i class="fas fa-heartbeat"></i> Integration Health</a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneInts">
                        <div class="card-body p-0">
                            <div class="summary-label"> Live Integrations </div>
                            <div class="summary-value" id="sumLive"> 0 </div>
                            <div class="summary-change" id="sumLiveSub"></div>
                            <div class="summary-icon green"><i class="fas fa-plug"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneCreds">
                        <div class="card-body p-0">
                            <div class="summary-label"> Credentials to Act On </div>
                            <div class="summary-value" id="sumCred"> 0 </div>
                            <div class="summary-change" id="sumCredSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-key"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneIps">
                        <div class="card-body p-0">
                            <div class="summary-label"> IP Approvals Waiting </div>
                            <div class="summary-value" id="sumIp"> 0 </div>
                            <div class="summary-change" id="sumIpSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-network-wired"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-tab="paneHooks">
                        <div class="card-body p-0">
                            <div class="summary-label"> Webhooks With Problems </div>
                            <div class="summary-value" id="sumHook"> 0 </div>
                            <div class="summary-change" id="sumHookSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-exchange-alt"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- SETTINGS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-sliders-h"></i> </div>
                        <div>
                            <h3 class="card-title">Integration Settings</h3>
                            <div class="section-subtitle" id="setSub">Connection, credentials, allowed IPs and webhooks for every client and supplier API</div>
                        </div>
                    </div>
                    <div class="d-flex align-items-center flex-wrap">
                        <button class="btn btn-light-custom btn-sm mr-2 d-none" id="addCred"><i class="fas fa-plus"></i> Add Credential</button>
                        <button class="btn btn-light-custom btn-sm mr-2 d-none" id="addIp"><i class="fas fa-plus"></i> Add IP Range</button>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="setSearch" class="form-control" placeholder="Integration, partner, IP, URL, reference...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="dirFilter" class="custom-select">
                                <option value=""> Demand and Supply </option>
                                <option>Demand</option>
                                <option>Supply</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="envFilter" class="custom-select">
                                <option value=""> Production and Sandbox </option>
                                <option>Production</option>
                                <option>Sandbox</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <ul class="nav nav-tabs px-3 pt-2" id="setTabs">
                    <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#paneInts">Integrations</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneCreds">Credentials</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneIps">IP Allowlist</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneHooks">Webhooks</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#paneDefaults">Defaults</a></li>
                </ul>
                <div class="tab-content">
                    <div class="tab-pane fade show active" id="paneInts">
                        <div class="table-responsive">
                            <table id="intTable" class="table custom-table fin-table mb-0">
                                <thead><tr><th>Integration</th><th>Direction</th><th>Version</th><th>Authentication</th><th>Base URL</th><th>Limits</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneCreds">
                        <div class="table-responsive">
                            <table id="credTable" class="table custom-table fin-table mb-0">
                                <thead><tr><th>Credential</th><th>Integration</th><th>Environment</th><th>Value</th><th>Created</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneIps">
                        <div class="table-responsive">
                            <table id="ipTable" class="table custom-table fin-table mb-0">
                                <thead><tr><th>IP Range</th><th>Integration</th><th>Environment</th><th>Label</th><th>Added</th><th>Approved</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneHooks">
                        <div class="table-responsive">
                            <table id="hookTable" class="table custom-table fin-table mb-0">
                                <thead><tr><th>Webhook</th><th>Integration</th><th>URL</th><th>Security</th><th>Last Delivery</th><th>Status</th><th>Actions</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                    <div class="tab-pane fade" id="paneDefaults">
                        <div class="p-3">
                            <div class="alert alert-danger small py-2 d-none" id="gErrors"></div>
                            <p class="small text-muted">Used by every integration that has "Use platform defaults" switched on. Changes apply to new calls straight away and are written to the Audit Log.</p>
                            <div class="form-row">
                                <div class="form-group col-md-3"><label for="gTimeout">Request timeout (ms)</label><input id="gTimeout" type="number" class="form-control" min="500" max="30000" step="100"></div>
                                <div class="form-group col-md-3"><label for="gRpm">Requests per minute</label><input id="gRpm" type="number" class="form-control" min="1" max="5000"></div>
                                <div class="form-group col-md-3"><label for="gRph">Requests per hour</label><input id="gRph" type="number" class="form-control" min="1" max="200000"></div>
                                <div class="form-group col-md-3"><label for="gOnLimit">When a partner returns 429</label>
                                    <select id="gOnLimit" class="custom-select"><option value="backoff">Back off and retry</option><option value="queue">Queue and send later</option><option value="drop">Drop and log</option></select></div>
                                <div class="form-group col-md-3"><label for="gRetry">Retries</label><input id="gRetry" type="number" class="form-control" min="0" max="10"></div>
                                <div class="form-group col-md-3"><label for="gDelay">First retry after (seconds)</label><input id="gDelay" type="number" class="form-control" min="1" max="3600"></div>
                                <div class="form-group col-md-3"><label for="gBackoff">Backoff multiplier</label><input id="gBackoff" type="number" class="form-control" min="1" max="5" step="0.5"></div>
                                <div class="form-group col-md-3"><label for="gMaxDelay">Longest wait between retries (seconds)</label><input id="gMaxDelay" type="number" class="form-control" min="1" max="86400"></div>
                                <div class="form-group col-md-3"><label for="gRotate">Rotate credentials every (days)</label><input id="gRotate" type="number" class="form-control" min="30" max="730"></div>
                                <div class="form-group col-md-3"><label for="gWarn">Warn before expiry (days)</label><input id="gWarn" type="number" class="form-control" min="1" max="90"></div>
                                <div class="form-group col-md-3"><label for="gRetention">Keep API logs (days)</label><input id="gRetention" type="number" class="form-control" min="30" max="365"></div>
                                <div class="form-group col-md-3"><label for="gHash">Redirect signature</label>
                                    <select id="gHash" class="custom-select"><option>HMAC-SHA256</option><option>SHA-256 hash</option><option>HMAC-SHA1 (legacy)</option></select></div>
                                <div class="form-group col-md-4">
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="gIpReq"><label class="custom-control-label" for="gIpReq">Production supply calls must come from an allowed IP</label></div>
                                </div>
                                <div class="form-group col-md-4">
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="gSign"><label class="custom-control-label" for="gSign">Reject unsigned redirects and webhooks</label></div>
                                </div>
                                <div class="form-group col-md-4">
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="gMask" disabled><label class="custom-control-label" for="gMask">Mask personal data and secrets in logs (always on)</label></div>
                                </div>
                                <div class="form-group col-md-8 mb-0"><label for="gReason">Reason for the change</label><input id="gReason" class="form-control" maxlength="200"><div class="invalid-feedback">Give a reason.</div></div>
                                <div class="form-group col-md-4 mb-0 d-flex align-items-end">
                                    <button type="button" class="btn btn-light-custom mr-2" id="gReset">Undo Changes</button>
                                    <button type="button" class="btn btn-primary border-radius" id="gSave"><i class="fas fa-save"></i> Save Defaults</button>
                                </div>
                            </div>
                            <div class="section-subtitle font-weight-bold mt-3 mb-2">Changes</div>
                            <ul class="fin-history" id="gHistory"></ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        INTEGRATION MODAL
    ========================================================= -->
    <div class="modal fade" id="intModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="iTitle">Integration</h5>
                        <small class="text-muted" id="iSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="iErrors"></div>
                    <ul class="nav nav-tabs mb-3" id="iTabs">
                        <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tabConn">Connection</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabEnd">Endpoints</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabLimits">Limits &amp; Retries</a></li>
                        <li class="nav-item" id="tabRedirLi"><a class="nav-link" data-toggle="tab" href="#tabRedir">Redirects</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabIHist">History</a></li>
                    </ul>
                    <div class="tab-content">
                        <div class="tab-pane fade show active" id="tabConn">
                            <div class="form-row">
                                <div class="form-group col-md-6"><label for="iBase">Production base URL</label><input id="iBase" class="form-control"><div class="invalid-feedback">Must start with https://</div></div>
                                <div class="form-group col-md-6"><label for="iSandbox">Sandbox base URL</label><input id="iSandbox" class="form-control"><div class="invalid-feedback">Must start with https://</div></div>
                                <div class="form-group col-md-3"><label for="iVersion">API version</label><select id="iVersion" class="custom-select"></select><small class="form-text text-muted" id="iVersionHelp"></small></div>
                                <div class="form-group col-md-3"><label>Authentication</label><input id="iAuth" class="form-control" disabled></div>
                                <div class="form-group col-md-3"><label for="iStatus">Status</label>
                                    <select id="iStatus" class="custom-select"><option>Live</option><option>Paused</option><option>Sandbox only</option><option>Disabled</option></select></div>
                                <div class="form-group col-md-3"><label for="iOwner">Technical owner</label><select id="iOwner" class="custom-select"></select></div>
                                <div class="form-group col-md-6"><label for="iCert">UAT certified on</label><input id="iCert" type="date" class="form-control"><small class="form-text text-muted">Needed before Live.</small></div>
                                <div class="form-group col-md-6"><label for="iReason">Reason (for status changes)</label><input id="iReason" class="form-control" maxlength="200"><div class="invalid-feedback">Give a reason for the status change.</div></div>
                            </div>
                            <div class="section-subtitle font-weight-bold mb-2">Go-live checklist</div>
                            <ul class="fin-history" id="iChecklist"></ul>
                        </div>
                        <div class="tab-pane fade" id="tabEnd">
                            <table class="table mini-table" id="iEndpoints">
                                <thead><tr><th>Endpoint</th><th>Method</th><th>Path</th><th>Timeout (ms)</th><th>Rate limit</th><th>Active</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                        <div class="tab-pane fade" id="tabLimits">
                            <div class="custom-control custom-switch mb-3"><input type="checkbox" class="custom-control-input" id="iDefaults"><label class="custom-control-label" for="iDefaults">Use platform defaults</label></div>
                            <div class="form-row" id="iLimitForm">
                                <div class="form-group col-md-3"><label for="iRpm">Requests per minute</label><input id="iRpm" type="number" class="form-control" min="1"></div>
                                <div class="form-group col-md-3"><label for="iRph">Requests per hour</label><input id="iRph" type="number" class="form-control" min="1"></div>
                                <div class="form-group col-md-3"><label for="iTimeout">Timeout (ms)</label><input id="iTimeout" type="number" class="form-control" min="500"></div>
                                <div class="form-group col-md-3"><label for="iOnLimit">When the partner returns 429</label><select id="iOnLimit" class="custom-select"><option value="backoff">Back off and retry</option><option value="queue">Queue and send later</option><option value="drop">Drop and log</option></select></div>
                                <div class="form-group col-md-3"><label for="iRetry">Retries</label><input id="iRetry" type="number" class="form-control" min="0" max="10"></div>
                                <div class="form-group col-md-3"><label for="iDelay">First retry after (s)</label><input id="iDelay" type="number" class="form-control" min="1"></div>
                                <div class="form-group col-md-3"><label for="iBackoff">Backoff multiplier</label><input id="iBackoff" type="number" class="form-control" min="1" max="5" step="0.5"></div>
                                <div class="form-group col-md-3"><label>Retry schedule</label><input id="iSchedule" class="form-control" disabled></div>
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabRedir">
                            <p class="small text-muted mb-2" id="iRedirHelp"></p>
                            <div class="form-row" id="iRedirects"></div>
                        </div>
                        <div class="tab-pane fade" id="tabIHist"><ul class="fin-history" id="iHistory"></ul></div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="iTest"><i class="fas fa-vial"></i> Test Connection</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="iSave"><i class="fas fa-save"></i> Save</button>
                </div>
            </div>
        </div>
    </div>

    <!-- CREDENTIAL MODAL: add, rotate, replace, revoke -->
    <div class="modal fade" id="credModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="cTitle">Credential</h5>
                        <small class="text-muted" id="cSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="cErrors"></div>
                    <p class="small" id="cText"></p>
                    <div class="form-row">
                        <div class="form-group col-md-6 c-new"><label for="cInt">Integration</label><select id="cInt" class="custom-select"></select></div>
                        <div class="form-group col-md-6 c-new"><label for="cType">Type</label><select id="cType" class="custom-select"></select></div>
                        <div class="form-group col-md-6 c-new"><label for="cEnv">Environment</label><select id="cEnv" class="custom-select"><option>Production</option><option>Sandbox</option></select></div>
                        <div class="form-group col-md-6 c-new c-rot"><label for="cExpires">Expires</label><input id="cExpires" type="date" class="form-control"><div class="invalid-feedback" id="cExpMsg"></div></div>
                        <div class="form-group col-12 c-value"><label for="cValue">Value from the partner</label><input id="cValue" type="password" class="form-control" autocomplete="off"><small class="form-text text-muted">Sent straight to the secrets vault. It is never shown again here; only the last 4 characters are kept.</small><div class="invalid-feedback" id="cValueMsg"></div></div>
                        <div class="form-group col-12 mb-0"><label for="cReason">Reason</label><input id="cReason" class="form-control" maxlength="200"><div class="invalid-feedback">Give a reason.</div></div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="cConfirm">Confirm</button>
                </div>
            </div>
        </div>
    </div>

    <!-- IP MODAL -->
    <div class="modal fade" id="ipModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Add IP Range</h5>
                        <small class="text-muted">A second System Administrator approves it before it takes effect.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-row">
                        <div class="form-group col-md-6"><label for="pInt">Integration</label><select id="pInt" class="custom-select"></select></div>
                        <div class="form-group col-md-6"><label for="pEnv">Environment</label><select id="pEnv" class="custom-select"><option>Production</option><option>Sandbox</option></select></div>
                        <div class="form-group col-md-6"><label for="pCidr">IP or range (CIDR)</label><input id="pCidr" class="form-control" placeholder="203.0.113.0/28"><div class="invalid-feedback" id="pCidrMsg"></div></div>
                        <div class="form-group col-md-6"><label for="pLabel">Label</label><input id="pLabel" class="form-control" maxlength="60" placeholder="Partner EU data centre"></div>
                        <div class="form-group col-12 mb-0"><label for="pNote">Why this range is needed</label><input id="pNote" class="form-control" maxlength="200"><div class="invalid-feedback">Needed for ranges wider than /24.</div></div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="pConfirm"><i class="fas fa-plus"></i> Request Approval</button>
                </div>
            </div>
        </div>
    </div>

    <!-- WEBHOOK MODAL -->
    <div class="modal fade" id="hookModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="hTitle">Webhook</h5>
                        <small class="text-muted" id="hSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="hErrors"></div>
                    <div class="form-row">
                        <div class="form-group col-md-8"><label for="hUrl">URL</label><input id="hUrl" class="form-control"><div class="invalid-feedback" id="hUrlMsg"></div></div>
                        <div class="form-group col-md-4"><label for="hAuth">Security</label><select id="hAuth" class="custom-select"><option>HMAC-SHA256 signature</option><option>Bearer token</option><option>Basic auth</option><option>None</option></select></div>
                        <div class="form-group col-md-4"><label for="hRetry">Retries</label><input id="hRetry" type="number" class="form-control" min="0" max="10"></div>
                        <div class="form-group col-md-4"><label for="hDelay">First retry after (s)</label><input id="hDelay" type="number" class="form-control" min="1"></div>
                        <div class="form-group col-md-4"><label for="hTimeout">Timeout (ms)</label><input id="hTimeout" type="number" class="form-control" min="500"></div>
                        <div class="form-group col-12 mb-2"><label>Events</label><div id="hEvents"></div></div>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2">Recent deliveries</div>
                    <table class="table mini-table" id="hDeliveries"><thead><tr><th>Time</th><th>Event</th><th>Response</th><th class="num">Tries</th><th class="num">Duration</th></tr></thead><tbody></tbody></table>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="hTest"><i class="fas fa-paper-plane"></i> Send Test Event</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="hSave"><i class="fas fa-save"></i> Save</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You';
            /* Integrations and endpoints shared with API Reports, API Exceptions and Integration Failures */
            var INTEGRATIONS = [
                { id: 'INT-001', name: 'Cint Marketplace API', partner: 'Cint', dir: 'Demand', version: 'v2.3', auth: 'API key', owner: 'Arjun T.', p50: 160, share: 0.35, live: '2023-03-14' },
                { id: 'INT-002', name: 'Dynata Demand API', partner: 'Dynata', dir: 'Demand', version: 'v3.1', auth: 'OAuth 2.0', owner: 'Arjun T.', p50: 220, share: 0.30, live: '2023-07-02' },
                { id: 'INT-003', name: 'Toluna Sample Exchange', partner: 'Toluna', dir: 'Demand', version: 'v1.4', auth: 'OAuth 2.0', owner: 'Neha R.', p50: 190, share: 0.20, live: '2024-01-22' },
                { id: 'INT-004', name: 'PureSpectrum Buyer API', partner: 'PureSpectrum', dir: 'Demand', version: 'v2.0', auth: 'API key', owner: 'Neha R.', p50: 140, share: 0.15, live: '2024-04-09' },
                { id: 'INT-011', name: 'Panel Network Global', partner: 'SUP-000001', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Arjun T.', p50: 90, share: 0.34, live: '2023-02-20' },
                { id: 'INT-012', name: 'Insight Supply Ltd.', partner: 'SUP-000002', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Arjun T.', p50: 110, share: 0.16, live: '2023-05-11' },
                { id: 'INT-013', name: 'Audience Hub', partner: 'SUP-000003', dir: 'Supply', version: 'v1.1', auth: 'Hashed URLs (SHA-256)', owner: 'Neha R.', p50: 130, share: 0.07, live: '2024-02-05' },
                { id: 'INT-014', name: 'Research Panel Co.', partner: 'SUP-000004', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Neha R.', p50: 120, share: 0.09, live: '2024-03-18' },
                { id: 'INT-015', name: 'Mobile Pulse', partner: 'SUP-000005', dir: 'Supply', version: 'v1.0', auth: 'Hashed URLs (SHA-256)', owner: 'Neha R.', p50: 170, share: 0.05, live: '2025-01-27' },
                { id: 'INT-016', name: 'B2B Voices', partner: 'SUP-000006', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Arjun T.', p50: 100, share: 0.04, live: '2024-11-04' },
                { id: 'INT-017', name: 'HBG Owned Panel', partner: 'SUP-000007', dir: 'Supply', version: 'v2.0', auth: 'Internal service token', owner: 'Arjun T.', p50: 40, share: 0.25, live: '2022-11-01' },
                { id: 'INT-018', name: 'Rewards Republic', partner: 'SUP-000008', dir: 'Supply', version: 'v1.0', auth: 'Hashed URLs (SHA-256)', owner: 'Neha R.', p50: 150, share: 0.03, live: '2025-06-16', disabledOn: '2026-10-10', disabledAt: '09:12' }
            ];
            /* [key, name, method, path, daily volume (fixed calls, or a multiple of respondent traffic), latency factor, timeout ms, rate limit] */
            var ENDPOINTS = {
                Demand: [
                    ['inv', 'Survey Inventory', 'GET', '/surveys', { fixed: 1440 }, 1.4, 3000, '120/min'],
                    ['detail', 'Survey Detail', 'GET', '/surveys/{id}', { fixed: 520 }, 1.1, 3000, '120/min'],
                    ['qual', 'Qualifications', 'GET', '/surveys/{id}/qualifications', { fixed: 380 }, 1.2, 3000, '120/min'],
                    ['quota', 'Quotas', 'GET', '/surveys/{id}/quotas', { fixed: 860 }, 1.0, 3000, '60/min'],
                    ['status', 'Status Webhook (in)', 'POST', '/hbg/webhooks/{partner}/status', { fixed: 45 }, 0.5, 5000, 'none'],
                    ['entry', 'Respondent Entry', 'GET', '/entry', { traffic: 1 }, 0.6, 2000, '600/min'],
                    ['recon', 'Reconciliation', 'POST', '/reconciliations', { fixed: 0.3 }, 3.0, 10000, '10/min']
                ],
                Supply: [
                    ['offers', 'Survey Availability (out)', 'POST', '/offers', { fixed: 290 }, 1.3, 3000, '60/min'],
                    ['elig', 'Eligibility', 'POST', '/hbg/supply/v1/eligibility', { traffic: 1.3 }, 0.5, 1500, '900/min'],
                    ['entry', 'Respondent Entry', 'GET', '/hbg/supply/v1/entry', { traffic: 1 }, 0.6, 1500, '900/min'],
                    ['postback', 'Outcome Postback (out)', 'POST', '/postback', { traffic: 1 }, 0.8, 5000, '600/min'],
                    ['report', 'Reporting', 'GET', '/hbg/supply/v1/reports', { fixed: 24 }, 2.5, 10000, '10/min']
                ]
            };
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            /* HBG users, for technical owners */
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
            var NAME = {}; RAW.forEach(function(u) { NAME[u[1].split(' ')[0] + ' ' + u[1].split(' ')[1][0] + '.'] = u[1]; NAME[u[0]] = u[1]; });
            /* Integrations still in onboarding (see Organizations) */
            INTEGRATIONS.push({ id: 'INT-019', name: 'Northwind Insights API', partner: 'Northwind Insights', dir: 'Demand', version: 'v1.0', auth: 'OAuth 2.0', owner: 'Arjun T.', live: '', sandbox: true });
            INTEGRATIONS.push({ id: 'INT-020', name: 'Opinion Bridge', partner: 'SUP-pending', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Neha R.', live: '', sandbox: true });

            /* =====================================================
            SETTINGS DATA (PRD 10.17-10.21, 11.12). In production: GET /api/integrations/{id}/settings
            ===================================================== */
            var DEFAULTS = { timeout: 3000, rpm: 120, rph: 6000, onLimit: 'backoff', retry: 5, delay: 30, backoff: 2, maxDelay: 3600, rotate: 180, warn: 30, retention: 90, hash: 'HMAC-SHA256', ipReq: true, sign: true };
            var G_LOG = [['2026-06-02 10:00', 'Vikram Nair', 'Set credential rotation to every 180 days (was 365). Reason: security review.'], ['2026-09-14 16:30', 'Pooja Reddy', 'Set API log retention to 90 days (was 60). Reason: reconciliation disputes need 3 months of logs.']];
            var VERSIONS = { 'INT-002': [['v3.1', 'current'], ['v3.0', 'deprecated, switched off Dec 31, 2026']], 'INT-003': [['v1.4', 'current'], ['v2.0', 'available, Toluna asks to move by Mar 31, 2027']], 'INT-001': [['v2.3', 'current'], ['v2.2', 'deprecated']] };
            var LIMITS = { 'INT-001': [120, 6000], 'INT-002': [100, 5000], 'INT-003': [120, 6000], 'INT-004': [60, 3000] };
            var CRED_TYPE = { 'API key': ['API key'], 'OAuth 2.0': ['OAuth client'], 'Signed URLs + API key': ['API key', 'Signing secret'], 'Hashed URLs (SHA-256)': ['Salt'], 'Internal service token': ['Service token'] };
            var SETTINGS = INTEGRATIONS.map(function(I, n) {
                var host = I.dir === 'Demand' ? I.partner.toLowerCase().replace(/\W/g, '') : I.name.toLowerCase().replace(/\W/g, '');
                var s = { I: I, status: I.disabledOn ? 'Disabled' : (I.sandbox ? 'Sandbox only' : 'Live'), base: I.dir === 'Demand' ? 'https://api.' + host + '.example/' + I.version.split('.')[0] : 'https://hooks.' + host + '.example/hbg',
                    sandboxUrl: I.dir === 'Demand' ? 'https://sandbox.' + host + '.example/' + I.version.split('.')[0] : 'https://sandbox-hooks.' + host + '.example/hbg', cert: I.sandbox ? '' : addDays(I.live, -7),
                    useDefaults: !LIMITS[I.id], rpm: (LIMITS[I.id] || [DEFAULTS.rpm])[0], rph: (LIMITS[I.id] || [0, DEFAULTS.rph])[1], timeout: DEFAULTS.timeout, onLimit: I.id === 'INT-004' ? 'queue' : 'backoff', retry: DEFAULTS.retry, delay: DEFAULTS.delay, backoff: DEFAULTS.backoff,
                    endpoints: ENDPOINTS[I.dir].map(function(e) { return { key: e[0], name: e[1], method: e[2], path: e[3], timeout: e[6], limit: e[7], active: true }; }), log: [] };
                if (I.id === 'INT-017') { s.base = 'https://panel.internal.hbg/hbg'; s.sandboxUrl = 'https://panel-staging.internal.hbg/hbg'; }
                if (I.dir === 'Supply') {
                    var r = 'https://' + host + '.example/r?rid={rid}&s=';
                    s.redirects = { 'Complete': r + 'complete', 'Terminate': r + 'term', 'Quota full': r + 'overquota', 'Security': r + 'security', 'Error': r + 'error' };
                }
                if (I.id === 'INT-004') { s.endpoints.filter(function(e) { return e.key === 'quota'; })[0].limit = '30/min'; }
                if (I.live) { s.log.push([I.live + ' 10:00', NAME[I.owner], 'Went live on ' + I.version + ' after UAT certification']); }
                if (I.id === 'INT-004') { s.log.push(['2026-10-17 15:40', 'Arjun Thomas', 'Quota sync rate limit lowered to 30/min and 429 handling set to queue. Reason: PureSpectrum rate limited our calls on Oct 17.']); }
                if (I.id === 'INT-002') { s.log.push(['2026-10-15 09:10', 'Arjun Thomas', 'Timeout raised from 3000 to 5000 ms on Survey Inventory during Dynata latency incident']); s.endpoints[0].timeout = 5000; }
                if (I.disabledOn) { s.log.push([I.disabledOn + ' ' + I.disabledAt, 'Kiran Patel', 'Disabled. Reason: fraud spike; supplier suspended. All credentials revoked.']); }
                if (I.sandbox) { s.log.push(['2026-10-' + (I.id === 'INT-019' ? '06' : '09') + ' 11:00', NAME[I.owner], 'Sandbox connection set up for onboarding']); }
                return s;
            });
            function S(id) { return SETTINGS.filter(function(s) { return s.I.id === id; })[0]; }

            /* Credentials: only a reference and the last 4 characters are kept here; values live in the secrets vault */
            var CREDS = [], cn = 1;
            function cred(I, type, env, created, expires, status, issuer, extra) {
                var c = $.extend({ id: 'CRED-' + ('000' + cn++).slice(-4), int: I.id, type: type, env: env, created: created, expires: expires, status: status, issuer: issuer, last4: (I.id.slice(-3) + type.length + env.length + 'Qf7Zk2').slice(0, 4),
                    ref: 'vault://hbg/' + env.toLowerCase().slice(0, 4) + '/' + I.id.toLowerCase() + '/' + type.toLowerCase().replace(/\W+/g, '-'), log: [[created + ' 10:00', NAME[I.owner], 'Created' + (issuer === 'Partner' ? ' from the value sent by ' + partnerName(I) : ' and shared with ' + partnerName(I) + ' over the secure channel')]] }, extra || {});
                CREDS.push(c); return c;
            }
            function partnerName(I) { return I.dir === 'Demand' ? I.partner : I.name; }
            SETTINGS.forEach(function(s) {
                var I = s.I, base = I.live || '2026-10-01';
                (CRED_TYPE[I.auth] || ['API key']).forEach(function(t, k) {
                    var issuer = I.dir === 'Demand' ? 'Partner' : 'HBG', created = I.sandbox ? base : addDays(TODAY, -40 - (+I.id.slice(-2) * 9) % 140);
                    if (!I.sandbox) { cred(I, t, 'Production', created, t === 'OAuth client' || t === 'Service token' ? '' : addDays(created, 365), I.disabledOn ? 'Revoked' : 'Active', issuer); }
                    if (I.sandbox || k === 0) { cred(I, t, 'Sandbox', I.sandbox ? addDays(TODAY, -12) : addDays(created, -10), I.sandbox ? addDays(TODAY, 90) : addDays(created, 355), I.disabledOn ? 'Revoked' : 'Active', issuer); }
                });
            });
            /* Cases other pages refer to */
            CREDS.forEach(function(c) {
                if (c.int === 'INT-001' && c.env === 'Production') { c.created = '2025-11-02'; c.expires = '2026-11-02'; }
                if (c.int === 'INT-004' && c.env === 'Sandbox') { c.expires = '2026-10-01'; }
                if (c.int === 'INT-013' && c.env === 'Production') { c.created = '2025-02-05'; c.expires = ''; c.log[0][0] = '2025-02-05 10:00'; }
                if (c.int === 'INT-003' && c.env === 'Production') { c.created = '2026-10-12'; c.log.push(['2026-10-12 11:25', 'Neha Rao', 'Client secret replaced after Toluna rotated it without notice (authentication failures 08:00 to 11:00)']); }
                if (c.status === 'Revoked') { c.log.push(['2026-10-10 09:12', 'Kiran Patel', 'Revoked: integration disabled after fraud spike']); }
            });

            /* IP allowlist: where inbound calls to the HBG supply API and webhooks may come from */
            var IPS = [], ipn = 1;
            function ip(intId, env, cidr, label, by, on, appr, status) { IPS.push({ id: 'IP-' + ('00' + ipn++).slice(-3), int: intId, env: env, cidr: cidr, label: label, by: by, on: on, appr: appr, status: status }); }
            ip('INT-011', 'Production', '198.51.100.32/28', 'Panel Network US-East', 'Arjun Thomas', '2023-02-14', ['Vikram Nair', '2023-02-14'], 'Active');
            ip('INT-011', 'Production', '198.51.100.96/29', 'Panel Network US-West', 'Arjun Thomas', '2024-06-03', ['Pooja Reddy', '2024-06-04'], 'Active');
            ip('INT-012', 'Production', '203.0.113.16/28', 'Insight Supply London', 'Arjun Thomas', '2023-05-08', ['Vikram Nair', '2023-05-08'], 'Active');
            ip('INT-013', 'Production', '192.0.2.64/27', 'Audience Hub Amsterdam', 'Neha Rao', '2024-01-30', ['Vikram Nair', '2024-01-31'], 'Active');
            ip('INT-014', 'Production', '192.0.2.160/28', 'Research Panel Toronto', 'Neha Rao', '2024-03-12', ['Pooja Reddy', '2024-03-12'], 'Active');
            ip('INT-016', 'Production', '203.0.113.200/29', 'B2B Voices', 'Arjun Thomas', '2024-10-28', ['Vikram Nair', '2024-10-29'], 'Active');
            ip('INT-018', 'Production', '198.18.40.0/27', 'Rewards Republic Sydney', 'Neha Rao', '2025-06-10', ['Vikram Nair', '2025-06-10'], 'Disabled');
            ip('INT-003', 'Production', '198.51.100.140/30', 'Toluna webhook senders', 'Neha Rao', '2024-01-16', ['Vikram Nair', '2024-01-16'], 'Active');
            ip('INT-002', 'Production', '203.0.113.80/28', 'Dynata webhook senders', 'Arjun Thomas', '2023-06-27', ['Vikram Nair', '2023-06-27'], 'Active');
            ip('INT-015', 'Production', '192.0.2.200/29', 'Mobile Pulse Singapore', 'Neha Rao', '2025-01-21', ['Pooja Reddy', '2025-01-22'], 'Active');
            ip('INT-015', 'Production', '192.0.2.216/29', 'Mobile Pulse new data centre', 'Neha Rao', '2026-10-17', null, 'Pending');
            ip('INT-020', 'Sandbox', '198.51.100.176/28', 'Opinion Bridge test servers', 'Arjun Thomas', '2026-10-14', null, 'Pending');
            ip('INT-012', 'Production', '203.0.113.48/29', 'Insight Supply backup', USER, '2026-10-18', null, 'Pending');

            /* Webhooks and postbacks (PRD 10.21) */
            var HOOKS = [];
            SETTINGS.forEach(function(s, i) {
                var I = s.I, inbound = I.dir === 'Demand';
                HOOKS.push({ id: 'WH-' + ('00' + (i + 1)).slice(-3), int: I.id, dir: inbound ? 'Incoming' : 'Outgoing', url: inbound ? 'https://api.hbgconnect.example/hbg/webhooks/' + I.partner.toLowerCase().replace(/\W/g, '') + '/status' : s.base + '/postback',
                    events: inbound ? ['status.changed', 'survey.updated', 'quota.updated'] : ['complete', 'terminate', 'quota_full', 'security'], auth: I.id === 'INT-017' ? 'Bearer token' : 'HMAC-SHA256 signature', retry: 5, delay: 30, timeout: 5000,
                    active: !I.disabledOn && !I.sandbox, rate: I.id === 'INT-015' ? 9.1 : (I.id === 'INT-003' ? 0.4 : 0.1 + (i % 3) * 0.1), last: I.disabledOn ? '2026-10-10 09:10' : (I.sandbox ? '' : '2026-10-19 13:5' + (i % 10)), lastCode: I.id === 'INT-015' ? 500 : 200, log: [] });
            });
            HOOKS.filter(function(h) { return h.int === 'INT-015'; })[0].log.push(['2026-10-15 12:25', 'Neha Rao', 'Retries kept on while Mobile Pulse fixes their endpoint (ticket MP-2231)']);

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function shortDay(s) { return s.slice(0, 4) === TODAY.slice(0, 4) ? fmtDay(s).replace(/, \d{4}$/, '') : fmtDay(s); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : shortDay(d)) + ', ' + ts.slice(11); }
            function daysTo(d) { return Math.round((new Date(d + 'T00:00:00') - new Date(TODAY + 'T00:00:00')) / 86400000); }
            function nowStamp() { return TODAY + ' ' + NOW; }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
            function intLabel(id) { var I = S(id).I; return '<div class="small">' + esc(I.name) + '</div><div class="sub-value">' + I.id + ' · ' + I.dir + '</div>'; }
            var INT_CLASS = { 'Live': 'survey-live', 'Paused': 'survey-paused', 'Sandbox only': 'survey-testing', 'Disabled': 'survey-archived' };
            function schedule(retry, delay, backoff, max) { var out = [], d = delay; for (var i = 0; i < retry; i++) { out.push(d < 60 ? d + 's' : (d < 3600 ? Math.round(d / 60) + 'm' : Math.round(d / 3600) + 'h')); d = Math.min(d * backoff, max || DEFAULTS.maxDelay); } return out.join(', ') || 'no retries'; }
            function credState(c) {
                if (c.status !== 'Active') { return c.status; }
                if (c.expires && c.expires < TODAY) { return 'Expired'; }
                if (c.expires && daysTo(c.expires) <= DEFAULTS.warn) { return 'Expiring'; }
                if (!c.expires && daysTo(c.created) < -DEFAULTS.rotate) { return 'Rotation due'; }
                return 'Active';
            }
            var CRED_CLASS = { 'Active': 'survey-live', 'Expiring': 'survey-paused', 'Expired': 'survey-closed', 'Rotation due': 'survey-paused', 'Rotating': 'survey-testing', 'Revoked': 'survey-archived' };
            function needsAction(c) { return ['Expiring', 'Expired', 'Rotation due'].indexOf(credState(c)) > -1 && S(c.int).status !== 'Disabled'; }
            function hookProblem(h) { return h.active && h.rate >= 5; }

            $('#dataStamp').text('Connection, security and limits for every API integration. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');
            SETTINGS.forEach(function(s) { $('#cInt, #pInt').append(new Option(s.I.name + ' (' + s.I.id + ')', s.I.id)); });
            RAW.filter(function(u) { return u[7] === 'Active' && u[6].some(function(r) { return r[0] === 'API Integration Manager' || r[0] === 'System Administrator'; }); }).forEach(function(u) { $('#iOwner').append(new Option(u[1], u[1])); });

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var live = SETTINGS.filter(function(s) { return s.status === 'Live'; });
                $('#sumLive').text(live.length);
                $('#sumLiveSub').text(SETTINGS.filter(function(s) { return s.status === 'Sandbox only'; }).length + ' sandbox only · ' + SETTINGS.filter(function(s) { return s.status === 'Paused' || s.status === 'Disabled'; }).length + ' paused or disabled');
                var act = CREDS.filter(needsAction), exp = act.filter(function(c) { return credState(c) === 'Expired'; }).length;
                $('#sumCred').text(act.length); $('#sumCredSub').text(act.length ? exp + ' expired · ' + (act.length - exp) + ' expiring or due for rotation' : 'all credentials current');
                var pend = IPS.filter(function(x) { return x.status === 'Pending'; });
                var noIp = SETTINGS.filter(function(s) { return s.status === 'Live' && s.I.dir === 'Supply' && s.I.id !== 'INT-017' && !IPS.some(function(x) { return x.int === s.I.id && x.status === 'Active' && x.env === 'Production'; }); });
                $('#sumIp').text(pend.length); $('#sumIpSub').text(pend.length + ' waiting for a second admin' + (DEFAULTS.ipReq && noIp.length ? ' · ' + plural(noIp.length, 'live supplier') + ' with no allowed IP' : ''));
                var hp = HOOKS.filter(hookProblem);
                $('#sumHook').text(hp.length); $('#sumHookSub').text(hp.length ? hp.map(function(h) { return S(h.int).I.name + ' ' + h.rate + '% failing'; }).join(' · ') : 'all webhooks delivering');
            }

            /* =====================================================
            TABLES. Shared search, direction and environment filters
            ===================================================== */
            function match(I, env, text) {
                var q = $.trim($('#setSearch').val()).toLowerCase(), dir = $('#dirFilter').val(), ev = $('#envFilter').val();
                if (dir && I.dir !== dir) { return false; }
                if (ev && env && env !== ev) { return false; }
                return !q || (I.name + ' ' + I.id + ' ' + I.partner + ' ' + text).toLowerCase().indexOf(q) > -1;
            }
            function actions(items) { return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; }
            function item(act, icon, text, id) { return '<button type="button" class="dropdown-item js-' + act + '" data-id="' + id + '">' + (icon === 'eye' ? '<i class="fas fa-eye"></i>' : '<i class="fas ' + icon + '"></i>') + ' ' + text + '</button>'; }
            function empty(cols) { return '<tr><td colspan="' + cols + '" class="text-center text-muted small">Nothing matches these filters.</td></tr>'; }
            function renderInts() {
                var rows = SETTINGS.filter(function(s) { return match(s.I, s.status === 'Sandbox only' ? 'Sandbox' : 'Production', s.base); });
                $('#intTable tbody').html(rows.length ? rows.map(function(s) {
                    var I = s.I, v = VERSIONS[I.id], other = v ? v.filter(function(x) { return x[1] !== 'current'; })[0] : null;
                    return '<tr><td><div class="fin-name clickable js-int" data-id="' + I.id + '">' + esc(I.name) + '</div><div class="sub-value">' + I.id + ' · owner ' + esc(NAME[I.owner] || I.owner) + '</div></td><td class="small">' + I.dir + '</td>' +
                        '<td><div class="small">' + I.version + '</div>' + (other ? '<div class="sub-value' + (/deprecated/.test(other[1]) ? '' : ' margin-low') + '">' + other[0] + ' ' + esc(other[1]) + '</div>' : '') + '</td>' +
                        '<td class="small">' + esc(I.auth) + '</td><td><div class="small">' + esc(s.status === 'Sandbox only' ? s.sandboxUrl : s.base) + '</div></td>' +
                        '<td><div class="small">' + s.rpm + '/min · ' + s.rph + '/h</div><div class="sub-value">' + (s.useDefaults ? 'platform defaults' : 'custom') + ' · ' + s.retry + ' retries</div></td>' +
                        '<td>' + badge(INT_CLASS[s.status], s.status) + (s.status === 'Disabled' && I.disabledOn ? '<div class="sub-value">since ' + shortDay(I.disabledOn) + '</div>' : '') + '</td>' +
                        '<td>' + actions(item('int', 'eye', 'Configure', I.id) + item('test', 'fa-vial', 'Test Connection', I.id) + '<a class="dropdown-item" href="../alerts/integration-failures.php?integration=' + I.id + '"><i class="fas fa-heartbeat"></i> Health</a>') + '</td></tr>';
                }).join('') : empty(8));
            }
            function renderCreds() {
                var rows = CREDS.filter(function(c) { return match(S(c.int).I, c.env, c.type + ' ' + c.id + ' ' + c.ref); });
                $('#credTable tbody').html(rows.length ? rows.map(function(c) {
                    var st = credState(c), I = S(c.int).I, sub = st === 'Rotation due' ? 'last rotated ' + shortDay(c.created) : (c.expires ? (st === 'Expired' ? 'expired' : 'in ' + daysTo(c.expires) + ' days') : 'no expiry');
                    var items = item('credlog', 'eye', 'History', c.id);
                    if (c.status === 'Active' && S(c.int).status !== 'Disabled') { items += c.issuer === 'HBG' ? item('rotate', 'fa-sync-alt', 'Rotate', c.id) : item('replace', 'fa-sync-alt', 'Replace With New Value', c.id); items += item('revoke', 'fa-ban', 'Revoke', c.id); }
                    return '<tr><td><div class="fin-name">' + esc(c.type) + '</div><div class="sub-value">' + c.id + ' · issued by ' + (c.issuer === 'HBG' ? 'HBG' : esc(partnerName(I))) + '</div></td><td>' + intLabel(c.int) + ' </td><td class="small"> ' + c.env + '</td>' +
                        '<td><div class="small">••••••••' + esc(c.last4) + '</div><div class="sub-value">' + esc(c.ref) + '</div></td><td class="small">' + shortDay(c.created) + '</td>' +
                        '<td><div class="small">' + (c.expires ? shortDay(c.expires) : '-') + '</div><div class="sub-value' + (st === 'Expired' || st === 'Expiring' || st === 'Rotation due' ? ' margin-low' : '') + '">' + sub + '</div></td>' +
                        '<td>' + badge(CRED_CLASS[st], st) + '</td><td>' + actions(items) + '</td></tr>';
                }).join('') : empty(8));
            }
            function renderIps() {
                var rows = IPS.filter(function(x) { return match(S(x.int).I, x.env, x.cidr + ' ' + x.label); });
                $('#ipTable tbody').html(rows.length ? rows.map(function(x) {
                    var items = '';
                    if (x.status === 'Pending') { items += item('ipapprove', 'fa-check', 'Approve', x.id) + item('ipreject', 'fa-times', 'Reject', x.id); }
                    if (x.status === 'Active') { items += item('ipdisable', 'fa-ban', 'Disable', x.id); }
                    if (x.status === 'Disabled' && S(x.int).status !== 'Disabled') { items += item('ipenable', 'fa-check', 'Enable', x.id); }
                    return '<tr><td><div class="fin-name">' + esc(x.cidr) + '</div><div class="sub-value">' + x.id + ' · ' + size(x.cidr) + '</div></td><td>' + intLabel(x.int) + '</td><td class="small">' + x.env + '</td><td class="small">' + esc(x.label) + '</td>' +
                        '<td><div class="small">' + esc(x.by) + '</div><div class="sub-value">' + shortDay(x.on) + '</div></td><td>' + (x.appr ? '<div class="small">' + esc(x.appr[0]) + '</div><div class="sub-value">' + shortDay(x.appr[1]) + '</div>' : '<div class="small text-muted">waiting</div>') + '</td>' +
                        '<td>' + badge({ Active: 'survey-live', Pending: 'survey-testing', Disabled: 'survey-archived', Rejected: 'survey-closed' }[x.status], x.status) + '</td><td>' + (items ? actions(items) : '') + '</td></tr>';
                }).join('') : empty(8));
            }
            function renderHooks() {
                var rows = HOOKS.filter(function(h) { return match(S(h.int).I, S(h.int).status === 'Sandbox only' ? 'Sandbox' : 'Production', h.url + ' ' + h.events.join(' ')); });
                $('#hookTable tbody').html(rows.length ? rows.map(function(h) {
                    var st = !h.active ? (S(h.int).status === 'Sandbox only' ? 'Not live' : 'Paused') : (hookProblem(h) ? 'Failing' : 'Delivering');
                    var items = item('hook', 'eye', 'View and Edit', h.id) + item('hooktest', 'fa-paper-plane', 'Send Test Event', h.id) + (S(h.int).status === 'Disabled' ? '' : (h.active ? item('hookpause', 'fa-pause', 'Pause', h.id) : item('hookresume', 'fa-play', 'Resume', h.id)));
                    return '<tr><td><div class="fin-name clickable js-hook" data-id="' + h.id + '">' + h.id + '</div><div class="sub-value">' + h.dir + ' · ' + esc(h.events.join(', ')) + '</div></td><td>' + intLabel(h.int) + '</td>' +
                        '<td><div class="small">' + esc(h.url.replace(/^https:\/\//, '')) + '</div></td><td><div class="small">' + esc(h.auth) + '</div><div class="sub-value">' + h.retry + ' retries from ' + h.delay + 's</div></td>' +
                        '<td>' + (h.last ? '<div class="small">' + stamp(h.last) + ' · ' + h.lastCode + '</div><div class="sub-value' + (hookProblem(h) ? ' margin-low' : '') + '">' + h.rate.toFixed(1) + '% failed today</div>' : '<div class="small text-muted">none yet</div>') + '</td>' +
                        '<td>' + badge({ 'Delivering': 'survey-live', 'Failing': 'survey-closed', 'Paused': 'survey-paused', 'Not live': 'survey-testing' }[st], st) + '</td><td>' + actions(items) + '</td></tr>';
                }).join('') : empty(7));
            }
            function redraw() { renderInts(); renderCreds(); renderIps(); renderHooks(); renderSummary(); }
            var timer;
            $('#setSearch').on('input', function() { clearTimeout(timer); timer = setTimeout(redraw, 300); });
            $('#searchBtn').on('click', redraw);
            $('#dirFilter, #envFilter').on('change', redraw);
            $('#resetFilters').on('click', function() { $('#setSearch, #dirFilter, #envFilter').val(''); redraw(); });
            $('#setTabs a').on('shown.bs.tab', function() { var t = $(this).attr('href'); $('#addCred').toggleClass('d-none', t !== '#paneCreds'); $('#addIp').toggleClass('d-none', t !== '#paneIps'); $('#exportCsv').toggle(t !== '#paneDefaults'); });
            $('.summary-card[data-tab]').on('click', function() { $('#setTabs a[href="#' + $(this).data('tab') + '"]').tab('show'); });

            /* =====================================================
            INTEGRATION MODAL
            ===================================================== */
            var editing = null;
            function checklist(s, status) {
                var I = s.I, items = [
                    [!!$('#iCert').val() || !!s.cert, 'UAT certified'],
                    [CREDS.some(function(c) { return c.int === I.id && c.env === 'Production' && c.status === 'Active' && credState(c) !== 'Expired'; }), 'Active production credential'],
                    [I.dir === 'Demand' || I.id === 'INT-017' || !DEFAULTS.ipReq || IPS.some(function(x) { return x.int === I.id && x.env === 'Production' && x.status === 'Active'; }), 'Approved production IP range' + (DEFAULTS.ipReq ? '' : ' (not required)')],
                    [HOOKS.some(function(h) { return h.int === I.id && h.url; }), I.dir === 'Demand' ? 'Status webhook set up' : 'Outcome postback set up'],
                    [I.dir === 'Demand' || Object.keys(s.redirects || {}).every(function(k) { return /^https:\/\//.test(s.redirects[k]); }), 'Redirects set for every outcome']
                ];
                return items;
            }
            function renderChecklist(s) { $('#iChecklist').html(checklist(s).map(function(x) { return '<li><i class="fas fa-' + (x[0] ? 'check-circle text-success' : 'times-circle text-danger') + '"></i> ' + esc(x[1]) + '</li>'; }).join('')); }
            function openInt(s, tab) {
                editing = s; var I = s.I, ro = s.status === 'Disabled';
                $('#iErrors').addClass('d-none'); $('#intModal .is-invalid').removeClass('is-invalid'); $('#iReason').val('');
                $('#iTitle').text(I.name); $('#iSub').html(I.id + ' · ' + I.dir + ' · ' + esc(partnerName(I)) + ' · ' + badge(INT_CLASS[s.status], s.status));
                $('#iBase').val(s.base); $('#iSandbox').val(s.sandboxUrl);
                var v = VERSIONS[I.id] || [[I.version, 'current']];
                $('#iVersion').html(v.map(function(x) { return '<option value="' + x[0] + '">' + x[0] + ' (' + x[1].split(',')[0] + ')</option>'; }).join('')).val(I.version); versionHelp();
                $('#iAuth').val(I.auth); $('#iStatus').val(s.status); $('#iOwner').val(NAME[I.owner] || I.owner); $('#iCert').val(s.cert);
                $('#iDefaults').prop('checked', s.useDefaults); fillLimits(s);
                $('#iEndpoints tbody').html(s.endpoints.map(function(e, i) {
                    return '<tr><td><span class="fin-name">' + esc(e.name) + '</span></td><td class="small">' + e.method + '</td><td class="small">' + esc(e.path) + '</td>' +
                        '<td><input type="number" class="form-control form-control-sm js-etime" data-i="' + i + '" value="' + e.timeout + '" min="500" max="30000"></td>' +
                        '<td><input class="form-control form-control-sm js-elimit" data-i="' + i + '" value="' + esc(e.limit) + '" placeholder="120/min or none"></td>' +
                        '<td><div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input js-eactive" id="ea-' + i + '" data-i="' + i + '"' + (e.active ? ' checked' : '') + '><label class="custom-control-label" for="ea-' + i + '"></label></div></td></tr>';
                }).join(''));
                $('#tabRedirLi').toggle(!!s.redirects);
                if (s.redirects) {
                    $('#iRedirHelp').text('Where HBG sends respondents back to ' + partnerName(I) + ' after each outcome. {rid} is replaced with the supplier respondent ID, and every URL is signed with ' + DEFAULTS.hash + '.');
                    $('#iRedirects').html(Object.keys(s.redirects).map(function(k, i) { return '<div class="form-group col-md-6"><label for="rd-' + i + '">' + k + '</label><input id="rd-' + i + '" class="form-control js-redir" data-k="' + k + '" value="' + esc(s.redirects[k]) + '"><div class="invalid-feedback">Must be https:// and contain {rid}.</div></div>'; }).join(''));
                }
                $('#iHistory').html(s.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join('') || '<li class="text-muted">No changes yet.</li>');
                $('#intModal .tab-content').find('input, select').not('#iAuth, #iSchedule').prop('disabled', ro);
                if (!ro) { $('#iLimitForm input, #iLimitForm select').not('#iSchedule').prop('disabled', s.useDefaults); }
                $('#iStatus').prop('disabled', false); $('#iReason').prop('disabled', false);
                renderChecklist(s); $('#iSave').show();
                $('#iTabs a[href="#' + (tab || 'tabConn') + '"]').tab('show');
                $('#intModal').modal('show');
            }
            function versionHelp() { var v = (VERSIONS[editing.I.id] || []).filter(function(x) { return x[0] === $('#iVersion').val(); })[0]; $('#iVersionHelp').text(v ? v[1] : 'only version'); }
            $('#iVersion').on('change', versionHelp);
            $('#iCert').on('change', function() { renderChecklist(editing); });
            function fillLimits(s) {
                var src = $('#iDefaults').is(':checked') ? DEFAULTS : s;
                $('#iRpm').val(src.rpm); $('#iRph').val(src.rph); $('#iTimeout').val(src.timeout); $('#iOnLimit').val(src.onLimit); $('#iRetry').val(src.retry); $('#iDelay').val(src.delay); $('#iBackoff').val(src.backoff); scheduleText();
            }
            function scheduleText() { $('#iSchedule').val(schedule(+$('#iRetry').val(), +$('#iDelay').val(), +$('#iBackoff').val())); }
            $('#iRetry, #iDelay, #iBackoff').on('input', scheduleText);
            $('#iDefaults').on('change', function() { fillLimits(editing); $('#iLimitForm input, #iLimitForm select').not('#iSchedule').prop('disabled', this.checked); });
            function okLimit(v) { return v === 'none' || /^\d+\/(min|h)$/.test(v); }
            $('#iSave').on('click', function() {
                var s = editing, I = s.I, errs = [], st = $('#iStatus').val(), reason = $.trim($('#iReason').val()), changes = [];
                $('#intModal .is-invalid').removeClass('is-invalid');
                ['#iBase', '#iSandbox'].forEach(function(f) { if (!/^https:\/\/[^\s]+\.[^\s]+/.test($.trim($(f).val()))) { errs.push(($(f).attr('id') === 'iBase' ? 'Production' : 'Sandbox') + ' URL must start with https://'); $(f).addClass('is-invalid'); } });
                if ($.trim($('#iBase').val()) && $.trim($('#iBase').val()) === $.trim($('#iSandbox').val())) { errs.push('Production and sandbox URLs must be different.'); }
                var lim = { rpm: +$('#iRpm').val(), rph: +$('#iRph').val(), timeout: +$('#iTimeout').val(), onLimit: $('#iOnLimit').val(), retry: +$('#iRetry').val(), delay: +$('#iDelay').val(), backoff: +$('#iBackoff').val() };
                if (!(lim.rpm >= 1) || !(lim.rph >= 1)) { errs.push('Rate limits must be at least 1.'); }
                else if (lim.rph < lim.rpm) { errs.push('Requests per hour cannot be less than requests per minute.'); }
                if (!(lim.timeout >= 500 && lim.timeout <= 30000)) { errs.push('Timeout must be between 500 and 30000 ms.'); }
                if (!(lim.retry >= 0 && lim.retry <= 10)) { errs.push('Retries must be between 0 and 10.'); }
                if (!(lim.backoff >= 1 && lim.backoff <= 5)) { errs.push('Backoff multiplier must be between 1 and 5.'); }
                var eps = s.endpoints.map(function(e, i) { return $.extend({}, e, { timeout: +$('.js-etime[data-i=' + i + ']').val(), limit: $.trim($('.js-elimit[data-i=' + i + ']').val()), active: $('.js-eactive[data-i=' + i + ']').is(':checked') }); });
                eps.forEach(function(e) { if (!(e.timeout >= 500 && e.timeout <= 30000)) { errs.push(e.name + ': timeout must be 500 to 30000 ms.'); } if (!okLimit(e.limit)) { errs.push(e.name + ': rate limit must look like 120/min, 5000/h or none.'); } });
                if (eps.every(function(e) { return !e.active; }) && st === 'Live') { errs.push('A live integration needs at least one active endpoint.'); }
                if (eps.some(function(e) { return !e.active && e.key === 'entry'; }) && st === 'Live') { errs.push('Respondent Entry cannot be switched off while the integration is live. Pause the integration instead.'); }
                var redir = {};
                $('.js-redir').each(function() { var v = $.trim(this.value); redir[$(this).data('k')] = v; if (!/^https:\/\//.test(v) || v.indexOf('{rid}') < 0) { $(this).addClass('is-invalid'); errs.push($(this).data('k') + ' redirect must be https:// and contain {rid}.'); } });
                if (st !== s.status && !reason) { errs.push('Give a reason for changing the status.'); $('#iReason').addClass('is-invalid'); }
                if (st === 'Live' && s.status !== 'Live') { var missing = checklist(s).filter(function(x) { return !x[0]; }); if (s.status === 'Disabled') { errs.push('A disabled integration must be set up again from Sandbox only, with new credentials.'); } else if (missing.length) { errs.push('Cannot go live yet: ' + missing.map(function(x) { return x[1]; }).join(', ') + '.'); } }
                if (errs.length) { $('#iErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                if (s.base !== $.trim($('#iBase').val()) || s.sandboxUrl !== $.trim($('#iSandbox').val())) { changes.push('base URLs updated'); }
                if (I.version !== $('#iVersion').val()) { changes.push('API version ' + I.version + ' to ' + $('#iVersion').val()); }
                if ((NAME[I.owner] || I.owner) !== $('#iOwner').val()) { changes.push('technical owner to ' + $('#iOwner').val()); }
                if (s.useDefaults !== $('#iDefaults').is(':checked')) { changes.push($('#iDefaults').is(':checked') ? 'switched to platform defaults' : 'custom limits'); }
                ['rpm', 'rph', 'timeout', 'onLimit', 'retry', 'delay', 'backoff'].forEach(function(k) { if (!$('#iDefaults').is(':checked') && String(s[k]) !== String(lim[k])) { changes.push({ rpm: 'requests/min', rph: 'requests/hour', timeout: 'timeout', onLimit: '429 handling', retry: 'retries', delay: 'first retry delay', backoff: 'backoff' }[k] + ' ' + s[k] + ' to ' + lim[k]); } });
                eps.forEach(function(e, i) { var o = s.endpoints[i]; if (o.timeout !== e.timeout || o.limit !== e.limit || o.active !== e.active) { changes.push(e.name + (o.active !== e.active ? (e.active ? ' switched on' : ' switched off') : ' limits ' + e.timeout + ' ms, ' + e.limit)); } });
                Object.keys(redir).forEach(function(k) { if (s.redirects[k] !== redir[k]) { changes.push(k + ' redirect'); } });
                if ($('#iCert').val() !== s.cert) { changes.push('UAT certified ' + ($('#iCert').val() ? 'on ' + shortDay($('#iCert').val()) : 'cleared')); }
                if (st !== s.status) { changes.push('status ' + s.status + ' to ' + st + '. Reason: ' + reason); }
                $.extend(s, { base: $.trim($('#iBase').val()), sandboxUrl: $.trim($('#iSandbox').val()), useDefaults: $('#iDefaults').is(':checked'), endpoints: eps, cert: $('#iCert').val(), status: st });
                if (!s.useDefaults) { $.extend(s, lim); } else { $.extend(s, { rpm: DEFAULTS.rpm, rph: DEFAULTS.rph, timeout: DEFAULTS.timeout, onLimit: DEFAULTS.onLimit, retry: DEFAULTS.retry, delay: DEFAULTS.delay, backoff: DEFAULTS.backoff }); }
                if (s.redirects) { s.redirects = redir; }
                I.version = $('#iVersion').val(); I.owner = $('#iOwner').val();
                HOOKS.forEach(function(h) { if (h.int === I.id) { h.active = st === 'Live'; } });
                if (changes.length) { s.log.push([nowStamp(), USER, 'Changed ' + changes.join('; ')]); }
                $('#intModal').modal('hide'); redraw();
            });
            function testConn(s) {
                var ok = s.status !== 'Disabled' && s.I.id !== 'INT-019', ms = Math.round(s.I.p50 || 210);
                var text = s.status === 'Disabled' ? 'Not run: integration is disabled and its credentials are revoked.' : (ok ? 'Connected to ' + (s.status === 'Sandbox only' ? s.sandboxUrl : s.base) + ' in ' + ms + ' ms. Authentication (' + s.I.auth + ') accepted.' : 'Failed: sandbox returned 401. The OAuth client is not yet approved on the Northwind side.');
                s.log.push([nowStamp(), USER, 'Connection test: ' + text]);
                return [ok, text];
            }
            $('#iTest').on('click', function() { var r = testConn(editing); $('#iErrors').removeClass('d-none alert-danger alert-success').addClass(r[0] ? 'alert-success' : 'alert-danger').text(r[1]); });
            $('#intModal').on('hidden.bs.modal', function() { $('#iErrors').removeClass('alert-success').addClass('alert-danger'); });

            /* =====================================================
            CREDENTIALS. POST /api/credentials/{id}/rotate etc. Values go to the vault, never to this page
            ===================================================== */
            var credAction = null;
            function byCred(id) { return CREDS.filter(function(c) { return c.id === id; })[0]; }
            function openCred(action, c) {
                credAction = { action: action, c: c };
                $('#cErrors').addClass('d-none'); $('#credModal .is-invalid').removeClass('is-invalid'); $('#cReason, #cValue').val(''); $('#cReason').closest('.form-group').show(); $('#cConfirm').show();
                $('.c-new').toggle(action === 'add'); $('.c-rot').toggle(action === 'add' || action === 'rotate' || action === 'replace'); $('.c-value').toggle(action === 'add' || action === 'replace');
                var I = c ? S(c.int).I : null;
                $('#cTitle').text({ add: 'Add Credential', rotate: 'Rotate Credential', replace: 'Replace Credential', revoke: 'Revoke Credential' }[action]);
                $('#cSub').text(c ? c.type + ' · ' + I.name + ' · ' + c.env : 'Stored in the secrets vault');
                $('#cText').text(action === 'rotate' ? 'HBG makes a new value and shares it with ' + partnerName(I) + ' over the secure channel. The old value keeps working for 24 hours so they can switch over.' :
                    (action === 'replace' ? partnerName(I) + ' issued this credential. Paste the new value they sent. The old one stops being used straight away.' :
                    (action === 'revoke' ? 'The credential stops working at once. Calls that use it fail with 401.' : 'For values a partner sends you. Credentials HBG issues are made with Rotate.')));
                $('#cExpires').val(addDays(TODAY, action === 'add' ? 365 : Math.min(365, DEFAULTS.rotate * 2)));
                $('#cConfirm').text({ add: 'Save to Vault', rotate: 'Rotate', replace: 'Replace', revoke: 'Revoke' }[action]);
                if (action === 'add') { $('#cInt').trigger('change'); }
                $('#credModal').modal('show');
            }
            $('#cInt').on('change', function() { var I = S(this.value).I; $('#cType').html((CRED_TYPE[I.auth] || ['API key']).concat(['Certificate']).map(function(t) { return '<option>' + t + '</option>'; }).join('')); $('#cEnv').val(S(this.value).status === 'Sandbox only' ? 'Sandbox' : 'Production'); });
            $('#addCred').on('click', function() { openCred('add'); });
            $('#cConfirm').on('click', function() {
                var a = credAction.action, c = credAction.c, reason = $.trim($('#cReason').val()), val = $('#cValue').val(), exp = $('#cExpires').val(), errs = [];
                $('#credModal .is-invalid').removeClass('is-invalid');
                if (!reason) { errs.push('Give a reason.'); $('#cReason').addClass('is-invalid'); }
                if ((a === 'add' || a === 'replace') && val.length < 16) { errs.push('The value looks too short. Partner keys are at least 16 characters.'); $('#cValue').addClass('is-invalid'); $('#cValueMsg').text('At least 16 characters.'); }
                if ((a === 'add' || a === 'replace') && /\s/.test(val)) { errs.push('The value contains spaces. Paste it exactly as sent.'); $('#cValue').addClass('is-invalid'); $('#cValueMsg').text('No spaces.'); }
                if (a !== 'revoke' && exp && (exp <= TODAY || daysTo(exp) > 730)) { errs.push('Expiry must be within the next 2 years.'); $('#cExpires').addClass('is-invalid'); $('#cExpMsg').text('Tomorrow to 2 years from now.'); }
                if (a === 'revoke') {
                    var s = S(c.int), others = CREDS.filter(function(x) { return x !== c && x.int === c.int && x.env === c.env && x.type === c.type && x.status === 'Active'; });
                    if (c.env === 'Production' && s.status === 'Live' && !others.length) { errs.push('This is the only active ' + c.type + ' for a live integration. Pause the integration first, or rotate instead.'); }
                }
                if (errs.length) { $('#cErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                if (a === 'add') {
                    var I = S($('#cInt').val()).I, n = cred(I, $('#cType').val(), $('#cEnv').val(), TODAY, exp, 'Active', 'Partner');
                    n.last4 = val.slice(-4); n.log = [[nowStamp(), USER, 'Added to the vault. Reason: ' + reason]];
                } else if (a === 'rotate') {
                    var nw = cred(S(c.int).I, c.type, c.env, TODAY, exp, 'Active', 'HBG'); nw.log = [[nowStamp(), USER, 'Created by rotating ' + c.id + ' and shared with ' + partnerName(S(c.int).I) + '. Reason: ' + reason]];
                    c.status = 'Rotating'; c.expires = addDays(TODAY, 1); c.log.push([nowStamp(), USER, 'Rotated to ' + nw.id + '. Works until ' + shortDay(c.expires) + ' ' + NOW + ', then revoked. Reason: ' + reason]);
                } else if (a === 'replace') {
                    c.last4 = val.slice(-4); c.created = TODAY; c.expires = c.expires ? exp : ''; c.log.push([nowStamp(), USER, 'Replaced with the new value from ' + partnerName(S(c.int).I) + ' (ends ' + c.last4 + '). Reason: ' + reason]);
                } else {
                    c.status = 'Revoked'; c.log.push([nowStamp(), USER, 'Revoked. Reason: ' + reason]);
                }
                $('#credModal').modal('hide'); redraw();
            });
            function showCredLog(c) {
                credAction = null; $('#cErrors').addClass('d-none'); $('.c-new, .c-rot, .c-value').hide(); $('#cReason').closest('.form-group').hide(); $('#cConfirm').hide();
                $('#cTitle').text(c.type + ' history'); $('#cSub').text(c.id + ' · ' + S(c.int).I.name + ' · ' + c.env);
                $('#cText').html('<ul class="fin-history">' + c.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join('') + '</ul>');
                $('#credModal').modal('show');
            }

            /* =====================================================
            IP ALLOWLIST. Four-eyes: the person who adds a range cannot approve it
            ===================================================== */
            function ipNum(a) { return a.split('.').reduce(function(n, o) { return n * 256 + (+o); }, 0); }
            function parseCidr(v) {
                var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/.exec(v);
                if (!m || m.slice(1, 5).some(function(o) { return +o > 255; })) { return null; }
                var bits = m[5] === undefined ? 32 : +m[5]; if (bits > 32) { return null; }
                var start = ipNum(m.slice(1, 5).join('.')), sizeN = Math.pow(2, 32 - bits);
                return { bits: bits, start: start - (start % sizeN), end: start - (start % sizeN) + sizeN - 1, aligned: start % sizeN === 0 };
            }
            function size(c) { var p = parseCidr(c); return p ? (p.bits === 32 ? '1 address' : Math.pow(2, 32 - p.bits) + ' addresses') : ''; }
            function isPrivate(p) { return [['10.0.0.0', 8], ['172.16.0.0', 12], ['192.168.0.0', 16], ['127.0.0.0', 8]].some(function(r) { var s = ipNum(r[0]), e = s + Math.pow(2, 32 - r[1]) - 1; return p.start <= e && p.end >= s; }); }
            $('#addIp').on('click', function() { $('#pCidr, #pLabel, #pNote').val('').removeClass('is-invalid'); $('#ipModal').modal('show'); });
            $('#pConfirm').on('click', function() {
                var v = $.trim($('#pCidr').val()), p = parseCidr(v), env = $('#pEnv').val(), intId = $('#pInt').val(), err = '';
                $('#ipModal .is-invalid').removeClass('is-invalid');
                if (!p) { err = 'Enter an IPv4 address or CIDR range, for example 203.0.113.0/28.'; }
                else if (!p.aligned) { err = 'The range does not start on a ' + p.bits + '-bit boundary. Did you mean ' + [p.start >>> 24, (p.start >>> 16) & 255, (p.start >>> 8) & 255, p.start & 255].join('.') + '/' + p.bits + '?'; }
                else if (p.bits < 16) { err = 'Ranges wider than /16 are not allowed.'; }
                else if (env === 'Production' && isPrivate(p)) { err = 'Private addresses cannot be allowed in production.'; }
                else if (IPS.some(function(x) { var q = parseCidr(x.cidr); return x.int === intId && x.env === env && x.status !== 'Rejected' && x.status !== 'Disabled' && q.start <= p.end && q.end >= p.start; })) { err = 'This range overlaps one already listed for this integration.'; }
                if (err) { $('#pCidr').addClass('is-invalid'); $('#pCidrMsg').text(err); return; }
                if (p.bits < 24 && !$.trim($('#pNote').val())) { $('#pNote').addClass('is-invalid'); return; }
                ip(intId, env, v.indexOf('/') < 0 ? v + '/32' : v, $.trim($('#pLabel').val()) || 'Added ' + shortDay(TODAY), USER, TODAY, null, 'Pending');
                S(intId).log.push([nowStamp(), USER, 'Requested IP range ' + v + ' (' + env + ')' + ($.trim($('#pNote').val()) ? '. Reason: ' + $.trim($('#pNote').val()) : '')]);
                $('#ipModal').modal('hide'); redraw();
            });
            function ipAct(x, a) {
                if (a === 'ipapprove' && x.by === USER) { window.alert('You added this range, so another System Administrator has to approve it.'); return; }
                if (a === 'ipdisable' && S(x.int).status === 'Live' && S(x.int).I.dir === 'Supply' && DEFAULTS.ipReq && x.env === 'Production' && IPS.filter(function(y) { return y.int === x.int && y.env === 'Production' && y.status === 'Active'; }).length === 1 && !window.confirm('This is the last allowed production range for ' + S(x.int).I.name + '. Their calls will be refused. Disable anyway?')) { return; }
                x.status = { ipapprove: 'Active', ipreject: 'Rejected', ipdisable: 'Disabled', ipenable: 'Active' }[a];
                if (a === 'ipapprove') { x.appr = [USER, TODAY]; }
                S(x.int).log.push([nowStamp(), USER, { ipapprove: 'Approved', ipreject: 'Rejected', ipdisable: 'Disabled', ipenable: 'Enabled' }[a] + ' IP range ' + x.cidr + ' (' + x.label + ')']);
                redraw();
            }

            /* =====================================================
            WEBHOOKS
            ===================================================== */
            var hookEditing = null;
            function byHook(id) { return HOOKS.filter(function(h) { return h.id === id; })[0]; }
            function deliveries(h) {
                if (!h.last) { return []; }
                var out = [], t = new Date((h.last).replace(' ', 'T') + ':00').getTime();
                for (var i = 0; i < 8; i++) {
                    var fail = h.int === 'INT-015' ? i % 3 === 0 : (h.int === 'INT-018' ? true : false), d = new Date(t - i * 7 * 60000);
                    out.push([fmtTs(d), h.events[i % h.events.length], fail ? (h.int === 'INT-018' ? '403 Forbidden' : '500 Server error') : '200 OK', fail ? h.retry + 1 : 1, (fail ? 4800 : 140 + (i * 37) % 200) + ' ms']);
                }
                return out;
            }
            function fmtTs(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
            function openHook(h) {
                hookEditing = h; var ro = S(h.int).status === 'Disabled';
                $('#hErrors').addClass('d-none').removeClass('alert-success').addClass('alert-danger'); $('#hookModal .is-invalid').removeClass('is-invalid');
                $('#hTitle').text(h.id + ' · ' + (h.dir === 'Incoming' ? 'Incoming webhook' : 'Outcome postback')); $('#hSub').text(S(h.int).I.name + ' · ' + h.dir);
                $('#hUrl').val(h.url).prop('disabled', h.dir === 'Incoming' || ro); $('#hAuth').val(h.auth); $('#hRetry').val(h.retry); $('#hDelay').val(h.delay); $('#hTimeout').val(h.timeout);
                var all = h.dir === 'Incoming' ? ['status.changed', 'survey.updated', 'quota.updated', 'survey.closed'] : ['complete', 'terminate', 'quota_full', 'security', 'reconciliation'];
                $('#hEvents').html(all.map(function(e, i) { return '<div class="custom-control custom-checkbox custom-control-inline small"><input type="checkbox" class="custom-control-input js-ev" id="ev-' + i + '" value="' + e + '"' + (h.events.indexOf(e) > -1 ? ' checked' : '') + '><label class="custom-control-label" for="ev-' + i + '">' + e + '</label></div>'; }).join(''));
                $('#hookModal .modal-body').find('select, input').not('#hUrl').prop('disabled', ro);
                var d = deliveries(h);
                $('#hDeliveries tbody').html(d.length ? d.map(function(x) { return '<tr><td>' + stamp(x[0]) + '</td><td>' + x[1] + '</td><td' + (/^2/.test(x[2]) ? '' : ' class="margin-low"') + '>' + x[2] + '</td><td class="num">' + x[3] + '</td><td class="num">' + x[4] + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="text-muted">No deliveries yet.</td></tr>');
                $('#hSave, #hTest').toggle(!ro);
                $('#hookModal').modal('show');
            }
            $('#hSave').on('click', function() {
                var h = hookEditing, url = $.trim($('#hUrl').val()), ev = $('.js-ev:checked').map(function() { return this.value; }).get(), errs = [];
                if (!/^https:\/\/[^\s]+\.[^\s]+/.test(url)) { errs.push('The URL must start with https://'); $('#hUrl').addClass('is-invalid'); $('#hUrlMsg').text('Must be https://'); }
                if (!ev.length) { errs.push('Choose at least one event.'); }
                if ($('#hAuth').val() === 'None' && DEFAULTS.sign) { errs.push('Unsigned webhooks are rejected by the platform defaults. Choose a security method.'); }
                if (!(+$('#hRetry').val() >= 0 && +$('#hRetry').val() <= 10)) { errs.push('Retries must be 0 to 10.'); }
                if (!(+$('#hTimeout').val() >= 500 && +$('#hTimeout').val() <= 30000)) { errs.push('Timeout must be 500 to 30000 ms.'); }
                if (errs.length) { $('#hErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                var ch = [];
                if (h.url !== url) { ch.push('URL'); } if (h.auth !== $('#hAuth').val()) { ch.push('security to ' + $('#hAuth').val()); } if (h.events.join() !== ev.join()) { ch.push('events to ' + ev.join(', ')); }
                if (h.retry !== +$('#hRetry').val() || h.delay !== +$('#hDelay').val() || h.timeout !== +$('#hTimeout').val()) { ch.push('retries and timeout'); }
                $.extend(h, { url: url, auth: $('#hAuth').val(), events: ev, retry: +$('#hRetry').val(), delay: +$('#hDelay').val(), timeout: +$('#hTimeout').val() });
                if (ch.length) { S(h.int).log.push([nowStamp(), USER, h.id + ' changed: ' + ch.join(', ')]); }
                $('#hookModal').modal('hide'); redraw();
            });
            function hookTest(h) {
                var fail = h.int === 'INT-015' || h.int === 'INT-018', text = fail ? 'Test event failed: ' + (h.int === 'INT-018' ? '403 Forbidden (integration disabled)' : '500 Server error from Mobile Pulse after 4.8 s') : 'Test event delivered: 200 OK in 182 ms, signature verified.';
                S(h.int).log.push([nowStamp(), USER, h.id + ' test: ' + text]);
                return [!fail, text];
            }
            $('#hTest').on('click', function() { var r = hookTest(hookEditing); $('#hErrors').removeClass('d-none alert-danger alert-success').addClass(r[0] ? 'alert-success' : 'alert-danger').text(r[1]); });

            /* Row actions */
            $('#intTable').on('click', '.js-int', function() { openInt(S($(this).data('id'))); });
            $('#intTable').on('click', '.js-test', function() { var s = S($(this).data('id')), r = testConn(s); openInt(s, 'tabIHist'); $('#iErrors').removeClass('d-none alert-danger alert-success').addClass(r[0] ? 'alert-success' : 'alert-danger').text(r[1]); });
            $('#credTable').on('click', '.js-rotate, .js-replace, .js-revoke', function() { var c = byCred($(this).data('id')); openCred($(this).hasClass('js-rotate') ? 'rotate' : ($(this).hasClass('js-replace') ? 'replace' : 'revoke'), c); });
            $('#credTable').on('click', '.js-credlog', function() { showCredLog(byCred($(this).data('id'))); });
            $('#ipTable').on('click', '.dropdown-item', function() { var x = IPS.filter(function(y) { return y.id === $(this).data('id'); }.bind(this))[0], cls = this.className.match(/js-(ip\w+)/)[1]; ipAct(x, cls); });
            $('#hookTable').on('click', '.js-hook', function() { openHook(byHook($(this).data('id'))); });
            $('#hookTable').on('click', '.js-hooktest', function() { var h = byHook($(this).data('id')), r = hookTest(h); openHook(h); $('#hErrors').removeClass('d-none alert-danger alert-success').addClass(r[0] ? 'alert-success' : 'alert-danger').text(r[1]); });
            $('#hookTable').on('click', '.js-hookpause, .js-hookresume', function() {
                var h = byHook($(this).data('id')), on = $(this).hasClass('js-hookresume');
                if (on && S(h.int).status !== 'Live') { window.alert('The integration is not live, so this webhook cannot be resumed.'); return; }
                h.active = on; S(h.int).log.push([nowStamp(), USER, h.id + (on ? ' resumed. Queued events are sent now.' : ' paused. Events are queued for up to 72 hours.')]); redraw();
            });

            /* =====================================================
            PLATFORM DEFAULTS
            ===================================================== */
            var G_FIELDS = { gTimeout: ['timeout', 500, 30000], gRpm: ['rpm', 1, 5000], gRph: ['rph', 1, 200000], gRetry: ['retry', 0, 10], gDelay: ['delay', 1, 3600], gBackoff: ['backoff', 1, 5], gMaxDelay: ['maxDelay', 1, 86400], gRotate: ['rotate', 30, 730], gWarn: ['warn', 1, 90], gRetention: ['retention', 30, 365] };
            function fillDefaults() {
                Object.keys(G_FIELDS).forEach(function(f) { $('#' + f).val(DEFAULTS[G_FIELDS[f][0]]); });
                $('#gOnLimit').val(DEFAULTS.onLimit); $('#gHash').val(DEFAULTS.hash); $('#gIpReq').prop('checked', DEFAULTS.ipReq); $('#gSign').prop('checked', DEFAULTS.sign); $('#gMask').prop('checked', true); $('#gReason').val('');
                $('#gHistory').html(G_LOG.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join(''));
            }
            $('#gReset').on('click', function() { fillDefaults(); $('#gErrors').addClass('d-none'); $('#paneDefaults .is-invalid').removeClass('is-invalid'); });
            $('#gSave').on('click', function() {
                var errs = [], next = {}, ch = [];
                $('#paneDefaults .is-invalid').removeClass('is-invalid');
                Object.keys(G_FIELDS).forEach(function(f) { var g = G_FIELDS[f], v = +$('#' + f).val(); if (!($('#' + f).val() !== '' && v >= g[1] && v <= g[2])) { errs.push($('label[for=' + f + ']').text() + ' must be ' + g[1] + ' to ' + g[2] + '.'); $('#' + f).addClass('is-invalid'); } next[g[0]] = v; });
                next.onLimit = $('#gOnLimit').val(); next.hash = $('#gHash').val(); next.ipReq = $('#gIpReq').is(':checked'); next.sign = $('#gSign').is(':checked');
                if (next.rph < next.rpm) { errs.push('Requests per hour cannot be less than requests per minute.'); }
                if (next.maxDelay < next.delay) { errs.push('The longest wait cannot be shorter than the first retry delay.'); }
                if (next.warn >= next.rotate) { errs.push('The expiry warning must be shorter than the rotation period.'); }
                if (next.hash === 'HMAC-SHA1 (legacy)') { errs.push('HMAC-SHA1 is only allowed per integration for legacy partners, not as the default.'); }
                Object.keys(next).forEach(function(k) { if (String(next[k]) !== String(DEFAULTS[k])) { ch.push(k + ' ' + DEFAULTS[k] + ' to ' + next[k]); } });
                if (!ch.length) { errs.push('Nothing has changed.'); }
                var reason = $.trim($('#gReason').val()); if (ch.length && !reason) { errs.push('Give a reason.'); $('#gReason').addClass('is-invalid'); }
                if (errs.length) { $('#gErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                $('#gErrors').addClass('d-none');
                var users = SETTINGS.filter(function(s) { return s.useDefaults; });
                $.extend(DEFAULTS, next);
                users.forEach(function(s) { $.extend(s, { rpm: DEFAULTS.rpm, rph: DEFAULTS.rph, timeout: DEFAULTS.timeout, onLimit: DEFAULTS.onLimit, retry: DEFAULTS.retry, delay: DEFAULTS.delay, backoff: DEFAULTS.backoff }); });
                G_LOG.push([nowStamp(), USER, 'Changed ' + ch.join('; ') + '. Applies to ' + plural(users.length, 'integration') + ' on platform defaults. Reason: ' + reason]);
                fillDefaults(); redraw();
            });

            $('#exportCsv').on('click', function() {
                var tab = $('#setTabs .nav-link.active').attr('href'), rows;
                if (tab === '#paneCreds') { rows = [['Credential ID', 'Integration', 'Type', 'Environment', 'Issued By', 'Vault Reference', 'Last 4', 'Created', 'Expires', 'Status']]; CREDS.forEach(function(c) { rows.push([c.id, c.int, c.type, c.env, c.issuer, c.ref, c.last4, c.created, c.expires, credState(c)]); }); }
                else if (tab === '#paneIps') { rows = [['ID', 'Integration', 'Environment', 'CIDR', 'Label', 'Added By', 'Added On', 'Approved By', 'Approved On', 'Status']]; IPS.forEach(function(x) { rows.push([x.id, x.int, x.env, x.cidr, x.label, x.by, x.on, x.appr ? x.appr[0] : '', x.appr ? x.appr[1] : '', x.status]); }); }
                else if (tab === '#paneHooks') { rows = [['Webhook ID', 'Integration', 'Direction', 'URL', 'Events', 'Security', 'Retries', 'Timeout ms', 'Active', 'Failed Today %']]; HOOKS.forEach(function(h) { rows.push([h.id, h.int, h.dir, h.url, h.events.join('; '), h.auth, h.retry, h.timeout, h.active ? 'Yes' : 'No', h.rate.toFixed(1)]); }); }
                else { rows = [['Integration ID', 'Name', 'Direction', 'Version', 'Authentication', 'Base URL', 'Sandbox URL', 'Requests/min', 'Requests/hour', 'Timeout ms', 'Retries', 'Status', 'UAT Certified']]; SETTINGS.forEach(function(s) { rows.push([s.I.id, s.I.name, s.I.dir, s.I.version, s.I.auth, s.base, s.sandboxUrl, s.rpm, s.rph, s.timeout, s.retry, s.status, s.cert]); }); }
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-api-settings-' + tab.slice(5).toLowerCase() + '-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?integration=INT-003 opens it, ?tab=credentials|ips|webhooks|defaults */
            var params = new URLSearchParams(window.location.search);
            fillDefaults(); redraw();
            var tabs = { credentials: 'paneCreds', ips: 'paneIps', webhooks: 'paneHooks', defaults: 'paneDefaults' };
            if (tabs[params.get('tab')]) { $('#setTabs a[href="#' + tabs[params.get('tab')] + '"]').tab('show'); }
            if (params.get('integration') && S(params.get('integration'))) { openInt(S(params.get('integration'))); }
        });
    </script>

<?php include("../footer.php") ?>
