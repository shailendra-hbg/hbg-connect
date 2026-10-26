<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Add Supplier</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>suppliers/suppliers.php">Supplier</a></li>
                        <li class="breadcrumb-item active">Add Supplier</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content client-add">
            <form id="supplierForm">
                <div class="row">
                    <div class="col-xl-9">
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="far fa-building"></i> </div>
                                    <div>
                                        <h3 class="card-title">Supplier Master</h3>
                                        <div class="section-subtitle"> Core identity and classification of the supply partner. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Supplier Name <span class="required">*</span> </label>
                                            <input id="supplierName" type="text" class="form-control" placeholder="e.g. Panel Network Global" required> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> HBG Supplier ID </label>
                                            <input id="supplierCode" type="text" class="form-control" placeholder="SUP-000001"> 
                                            <small class="form-text">Leave blank to generate automatically.</small> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Supplier Type <span class="required">*</span> </label>
                                            <select id="supplierType" class="custom-select" required>
                                                <option value=""> Select type </option>
                                                <option> API Supplier </option>
                                                <option> Panel Provider </option>
                                                <option> Affiliate </option>
                                                <option> Publisher </option>
                                                <option> Sample Provider </option>
                                                <option> Network Partner </option>
                                                <option> HBG-Owned Panel </option>
                                                <option> Other Approved Source </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Legal Name </label>
                                            <input type="text" class="form-control" placeholder="Registered legal entity name"> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Supplier Status </label>
                                            <select id="supplierStatus" class="custom-select">
                                                <option selected> Pending </option>
                                                <option> Active </option>
                                                <option> Inactive </option>
                                                <option> Suspended </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Supply Manager </label>
                                            <select class="custom-select">
                                                <option value=""> Select manager </option>
                                                <option>Priya K.</option>
                                                <option>Alex R.</option>
                                                <option>Mark T.</option>
                                                <option>Sarah L.</option>
                                                <option>Neha S.</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Country </label>
                                            <select class="custom-select">
                                                <option value=""> Select headquarters country </option>
                                                <option>United States</option>
                                                <option>United Kingdom</option>
                                                <option>India</option>
                                                <option>Canada</option>
                                                <option>Germany</option>
                                                <option>France</option>
                                                <option>Australia</option>
                                                <option>Singapore</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Website </label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> 
                                                    <span class="input-group-text"><i class="fas fa-globe"></i></span> 
                                                </div>
                                                <input type="url" class="form-control" placeholder="https://supplier.com"> 
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Account Reference </label>
                                            <input type="text" class="form-control" placeholder="Optional external/reference ID"> 
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="far fa-user"></i> </div>
                                    <div>
                                        <h3 class="card-title">Contacts</h3>
                                        <div class="section-subtitle"> Business, technical and finance contacts for the supplier. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <!-- Primary -->
                                    <div class="col-lg-4">
                                        <div class="selection-box h-100">
                                            <div class="selection-title"> PRIMARY / BUSINESS CONTACT </div>
                                            <div class="form-group">
                                                <label> Name <span class="required">*</span> </label>
                                                <input type="text" class="form-control" placeholder="Full name" required> 
                                            </div>
                                            <div class="form-group">
                                                <label> Email <span class="required">*</span> </label>
                                                <input type="email" id="primaryEmail" class="form-control" placeholder="business@supplier.com" required> 
                                            </div>
                                            <div class="form-group mb-0">
                                                <label>Phone</label>
                                                <input type="text" class="form-control" placeholder="+1 000 000 0000"> 
                                            </div>
                                        </div>
                                    </div>
                                    <!-- Technical -->
                                    <div class="col-lg-4 mt-3 mt-lg-0">
                                        <div class="selection-box h-100">
                                            <div class="selection-title"> TECHNICAL CONTACT </div>
                                            <div class="form-group">
                                                <label>Name</label>
                                                <input type="text" class="form-control" placeholder="Technical contact"> 
                                            </div>
                                            <div class="form-group">
                                                <label>Email</label>
                                                <input type="email" class="form-control" placeholder="tech@supplier.com"> 
                                            </div>
                                            <div class="form-group mb-0">
                                                <label>Department</label>
                                                <input type="text" class="form-control" placeholder="Engineering / Integration"> 
                                            </div>
                                        </div>
                                    </div>
                                    <!-- Finance -->
                                    <div class="col-lg-4 mt-3 mt-lg-0">
                                        <div class="selection-box h-100">
                                            <div class="selection-title"> FINANCE CONTACT </div>
                                            <div class="form-group">
                                                <label>Name</label>
                                                <input type="text" class="form-control" placeholder="Finance contact"> 
                                            </div>
                                            <div class="form-group">
                                                <label>Email</label>
                                                <input type="email" class="form-control" placeholder="finance@supplier.com"> 
                                            </div>
                                            <div class="form-group mb-0">
                                                <label>Job Title</label>
                                                <input type="text" class="form-control" placeholder="Finance Manager"> 
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-globe-americas"></i> </div>
                                    <div>
                                        <h3 class="card-title">Markets & Supply Capabilities</h3>
                                        <div class="section-subtitle"> Coverage, languages, device support and respondent capabilities.</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="selection-box mb-3">
                                    <div class="selection-title"> MARKETS SUPPORTED </div>
                                    <div class="check-grid">
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketUS" value="US">
                                            <label class="custom-control-label" for="marketUS"> United States </label>
                                        </div>
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketUK" value="UK">
                                            <label class="custom-control-label" for="marketUK"> United Kingdom </label>
                                        </div>
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketIN" value="IN">
                                            <label class="custom-control-label" for="marketIN"> India </label>
                                        </div>
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketCA" value="CA">
                                            <label class="custom-control-label" for="marketCA"> Canada </label>
                                        </div>
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketAU" value="AU">
                                            <label class="custom-control-label" for="marketAU"> Australia </label>
                                        </div>
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketDE" value="DE">
                                            <label class="custom-control-label" for="marketDE"> Germany </label>
                                        </div>
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketFR" value="FR">
                                            <label class="custom-control-label" for="marketFR"> France </label>
                                        </div>
                                        <div class="custom-control custom-checkbox check-item">
                                            <input type="checkbox" class="custom-control-input market-check" id="marketSG" value="SG">
                                            <label class="custom-control-label" for="marketSG"> Singapore </label>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Languages Supported </label>
                                            <input type="text" class="form-control" placeholder="English, German, French..."> 
                                            <small class="form-text">Use master-language IDs in production.</small> 
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Panel / Source Type </label>
                                            <select class="custom-select">
                                                <option value=""> Select source type </option>
                                                <option> Proprietary Panel </option>
                                                <option> Partner Panel </option>
                                                <option> Affiliate Traffic </option>
                                                <option> Publisher Traffic </option>
                                                <option> Mixed Network </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Estimated Daily Capacity </label>
                                            <input type="number" min="0" class="form-control" placeholder="e.g. 50000"> 
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-3 mb-3 mb-md-0">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input type="checkbox" class="custom-control-input" id="desktopSupport" checked>
                                                <label class="custom-control-label option-title" for="desktopSupport"> Desktop </label>
                                            </div>
                                            <div class="option-description"> Desktop respondent traffic supported. </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3 mb-3 mb-md-0">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input type="checkbox" class="custom-control-input" id="mobileSupport" checked>
                                                <label class="custom-control-label option-title" for="mobileSupport"> Mobile </label>
                                            </div>
                                            <div class="option-description"> Smartphone respondent traffic supported. </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3 mb-3 mb-md-0">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input type="checkbox" class="custom-control-input" id="b2cSupport" checked>
                                                <label class="custom-control-label option-title" for="b2cSupport"> B2C Supply </label>
                                            </div>
                                            <div class="option-description"> Consumer audience targeting. </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input type="checkbox" class="custom-control-input" id="b2bSupport">
                                                <label class="custom-control-label option-title" for="b2bSupport"> B2B Supply </label>
                                            </div>
                                            <div class="option-description"> Professional/business audience support. </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-dollar-sign"></i> </div>
                                    <div>
                                        <h3 class="card-title">Commercial Terms</h3>
                                        <div class="section-subtitle"> Default supplier pricing and payment configuration. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Default Supplier CPI </label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> 
                                                    <span class="input-group-text">$</span> 
                                                </div>
                                                <input id="supplierCpi" type="number" min="0" step=".01" class="form-control" placeholder="2.50"> 
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>Currency</label>
                                            <select id="currency" class="custom-select">
                                                <option>USD</option>
                                                <option>EUR</option>
                                                <option>GBP</option>
                                                <option>INR</option>
                                                <option>CAD</option>
                                                <option>AUD</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Payment Terms </label>
                                            <select class="custom-select">
                                                <option>Net 30</option>
                                                <option>Net 15</option>
                                                <option>Net 45</option>
                                                <option>Net 60</option>
                                                <option>Prepaid</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Commercial Effective Date </label>
                                            <input type="date" class="form-control"> 
                                        </div>
                                    </div>
                                </div>
                                <div class="info-note"> <i class="fas fa-info-circle"></i>
                                    <div> This is the supplier's default rate. Country-specific and survey-specific CPI should be maintained as effective-dated commercial rates so historical transaction pricing remains unchanged. </div>
                                </div>
                            </div>
                        </div>

                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon red"> <i class="fas fa-traffic-light"></i> </div>
                                    <div>
                                        <h3 class="card-title">Traffic Controls</h3>
                                        <div class="section-subtitle"> Supplier-wide traffic limits and default allocation controls. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Traffic Status </label>
                                            <select id="trafficStatus" class="custom-select">
                                                <option> Restricted </option>
                                                <option> Enabled </option>
                                                <option> Paused </option>
                                                <option> Blocked </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Daily Traffic Cap </label>
                                            <input type="number" min="0" class="form-control" value="10000"> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Hourly Traffic Cap </label>
                                            <input type="number" min="0" class="form-control" value="1000"> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Default Priority </label>
                                            <select class="custom-select">
                                                <option>Normal</option>
                                                <option>High</option>
                                                <option>Low</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="alert alert-warning">
                                    <div><i class="fas fa-exclamation-triangle"></i> Supplier activation does not automatically grant access to every survey. Survey access should be controlled by Supplier Allocation using eligibility, CPI, caps, priority, allocation percentage and quality thresholds. </div>
                                </div>
                            </div>
                        </div>

                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-plug"></i> </div>
                                    <div>
                                        <h3 class="card-title">Integration Setup</h3>
                                        <div class="section-subtitle"> Initial supply integration and API onboarding preferences. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row mb-3">
                                    <div class="col-md-4 mb-3 mb-md-0">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input id="apiEnabled" type="checkbox" class="custom-control-input" checked>
                                                <label class="custom-control-label option-title" for="apiEnabled"> API Enabled </label>
                                            </div>
                                            <div class="option-description"> Supplier will participate through an API integration. </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4 mb-3 mb-md-0">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input id="postbackEnabled" type="checkbox" class="custom-control-input" checked>
                                                <label class="custom-control-label option-title" for="postbackEnabled"> Postbacks Enabled </label>
                                            </div>
                                            <div class="option-description"> Send asynchronous survey outcome notifications. </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input id="ipRestriction" type="checkbox" class="custom-control-input">
                                                <label class="custom-control-label option-title" for="ipRestriction"> IP Restriction </label>
                                            </div>
                                            <div class="option-description"> Restrict API access to approved supplier IPs. </div>
                                        </div>
                                    </div>
                                </div>
                                <div id="apiFields">
                                    <div class="row">
                                        <div class="col-md-4">
                                            <div class="form-group">
                                                <label> Integration Type </label>
                                                <select id="integrationType" class="custom-select">
                                                    <option> REST API </option>
                                                    <option> Redirect </option>
                                                    <option> Postback </option>
                                                    <option> Internal </option>
                                                    <option> Hybrid </option>
                                                </select>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-group">
                                                <label> Initial Environment </label>
                                                <select id="environment" class="custom-select">
                                                    <option> Sandbox </option>
                                                    <option> Production </option>
                                                </select>
                                            </div>
                                        </div>
                                        <div class="col-md-4">
                                            <div class="form-group">
                                                <label> API Version </label>
                                                <input type="text" class="form-control" value="v1"> 
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="form-group">
                                                <label> Base URL </label>
                                                <input type="url" class="form-control" placeholder="https://api.supplier.com/v1"> 
                                            </div>
                                        </div>
                                        <div class="col-md-3">
                                            <div class="form-group">
                                                <label> Authentication </label>
                                                <select class="custom-select">
                                                    <option>API Key</option>
                                                    <option>Bearer Token</option>
                                                    <option>OAuth 2.0</option>
                                                    <option>Basic Auth</option>
                                                    <option>Signature</option>
                                                    <option>Certificate</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div class="col-md-3">
                                            <div class="form-group">
                                                <label> Integration Status </label>
                                                <select class="custom-select">
                                                    <option>Setup</option>
                                                    <option>Testing</option>
                                                    <option>UAT</option>
                                                    <option>Ready</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="info-note"> <i class="fas fa-shield-alt"></i>
                                        <div> Do not enter production secrets on this supplier master form. Credentials should be created and governed from <strong>Supplier → API Configuration</strong> using a secure credential/secret-management process. </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon red"> <i class="fas fa-shield-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">Quality & Risk</h3>
                                        <div class="section-subtitle"> Initial supplier quality classification and traffic controls. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Quality Status </label>
                                            <select id="qualityStatus" class="custom-select">
                                                <option>Pending</option>
                                                <option>Good</option>
                                                <option>Watch</option>
                                                <option>Risk</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Risk Classification </label>
                                            <select class="custom-select">
                                                <option>Not Rated</option>
                                                <option>Low</option>
                                                <option>Medium</option>
                                                <option>High</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Initial Quality Threshold </label>
                                            <div class="input-group">
                                                <input type="number" min="0" max="100" value="85" class="form-control">
                                                <div class="input-group-append"> 
                                                    <span class="input-group-text">/ 100</span> 
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Client Rejection Alert </label>
                                            <div class="input-group">
                                                <input type="number" min="0" max="100" step=".1" value="5" class="form-control">
                                                <div class="input-group-append"> 
                                                    <span class="input-group-text">%</span> 
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="info-note"> <i class="fas fa-info-circle"></i>
                                    <div> Detailed fraud rules, duplicate detection, VPN/proxy controls, device intelligence and manual investigations belong in the Quality & Fraud module. This supplier page stores only the supplier-level quality classification and default thresholds. </div>
                                </div>
                            </div>
                        </div>

                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-tasks"></i> </div>
                                    <div>
                                        <h3 class="card-title">Onboarding Status</h3>
                                        <div class="section-subtitle"> Track the supplier from registration through production activation. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="onboarding-flow">
                                    <div class="onboarding-step done">
                                        <div class="step-icon"> <i class="fas fa-check"></i> </div>
                                        <div class="step-label"> Registration </div>
                                    </div>
                                    <div class="onboarding-step active">
                                        <div class="step-icon"> 2 </div>
                                        <div class="step-label"> Due Diligence </div>
                                    </div>
                                    <div class="onboarding-step">
                                        <div class="step-icon"> 3 </div>
                                        <div class="step-label"> Commercial Approval </div>
                                    </div>
                                    <div class="onboarding-step">
                                        <div class="step-icon"> 4 </div>
                                        <div class="step-label"> API / Operational Setup </div>
                                    </div>
                                    <div class="onboarding-step">
                                        <div class="step-icon"> 5 </div>
                                        <div class="step-label"> Production Activation </div>
                                    </div>
                                </div>
                                <div class="row mt-3">
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Current Stage </label>
                                            <select class="custom-select">
                                                <option>Registration</option>
                                                <option selected>Due Diligence</option>
                                                <option>Commercial Approval</option>
                                                <option>API / Operational Setup</option>
                                                <option>Production Activation</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Due Diligence Status </label>
                                            <select class="custom-select">
                                                <option>Not Started</option>
                                                <option selected>In Review</option>
                                                <option>Approved</option>
                                                <option>Rejected</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Target Go-Live Date </label>
                                            <input type="date" class="form-control"> 
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="far fa-sticky-note"></i> </div>
                                    <div>
                                        <h3 class="card-title">Operational Notes</h3>
                                        <div class="section-subtitle"> Internal notes, onboarding context and supplier considerations. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <textarea class="form-control" rows="4" placeholder="Add internal supplier notes..."></textarea>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-xl-3">
                        <div class="card payslip-card flex-fill p-0 summary-card">
                            <div class="card-header">
                                <h3 class="card-title">Supplier Summary</h3>
                            </div>
                            <div class="card-body">
                                <div class="text-center mb-3">
                                    <div id="summaryAvatar" class="summary-avatar">NS</div>
                                    <div id="summaryName" class="summary-name">New Supplier</div>
                                    <div id="summaryCode" class="summary-id">ID generated on save
                                    </div>
                                </div>
                                <div class="summary-line">
                                    <span>Type</span>
                                    <span id="summaryType">—</span>
                                </div>
                                <div class="summary-line">
                                    <span>Status</span>
                                    <span id="summaryStatus">Pending</span>
                                </div>
                                <div class="summary-line">
                                    <span>Markets</span>
                                    <span id="summaryMarkets">0 selected</span>
                                </div>
                                <div class="summary-line">
                                    <span>API Access</span>
                                    <span id="summaryApi" class="text-success">Enabled</span>
                                </div>
                                <div class="summary-line">
                                    <span>Integration</span>
                                    <span id="summaryIntegration">REST API</span>
                                </div>
                                <div class="summary-line">
                                    <span>Environment</span>
                                    <span id="summaryEnvironment">Sandbox</span>
                                </div>
                                <div class="summary-line">
                                    <span>Traffic</span>
                                    <span id="summaryTraffic">Restricted</span>
                                </div>
                                <div class="summary-line">
                                    <span>Quality</span>
                                    <span id="summaryQuality">Pending</span>
                                </div>
                                <div class="summary-line">
                                    <span>Default CPI</span>
                                    <span id="summaryCpi">—</span>
                                </div>
                                <div class="info-note mt-3">
                                    <i class="fas fa-info-circle"></i>
                                    <div>New suppliers should normally remain <strong>Pending</strong> until due diligence, commercial approval, integration/testing and activation controls are completed.</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
        <div class="footer-actions">
            <div class="d-flex justify-content-between align-items-center">
                <a href="<?php echo $base_url; ?>suppliers/suppliers.php" class="btn btn-outline-primary"><i class="fas fa-arrow-left"></i> Cancel</a>
                <div>
                    <button type="button" id="saveDraft" class="btn btn-warning mr-2">
                        <i class="far fa-save"></i> Save Draft
                    </button>
                    <button type="submit" form="supplierForm" class="btn btn-primary">
                        <i class="fas fa-plus"></i> Create Client
                    </button>
                </div>
            </div>
        </div>
    </div>

    <div class="modal fade" id="successModal" tabindex="-1" data-backdrop="static">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-body text-center p-4">
                    <div class="success-icon"> <i class="fas fa-check"></i> </div>
                    <h5 style="color:var(--theme_color);font-weight:700;">
                        Supplier Created
                    </h5>
                    <p class="text-muted"> The supplier master record has been created. Continue onboarding or configure the supplier integration. </p>
                    <div class="mt-4"> 
                        <a href="suppliers.php" class="btn btn-light-custom">
                            Supplier List
                        </a> <a href="supplier-details.php?id=2009" class="btn btn-light-custom ml-1">
                            Supplier Details
                        </a> <a href="supplier-api-configuration.php?id=2009" class="btn btn-theme ml-1">
                            Configure API
                        </a> 
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* ================================
            SUMMARY
            ================================ */
            function initials(name) {
                if(!name.trim()) {
                    return 'NS';
                }
                var parts = name.trim().split(/\s+/);
                if(parts.length === 1) {
                    return parts[0].substring(0, 2).toUpperCase();
                }
                return(parts[0][0] + parts[1][0]).toUpperCase();
            }
            $('#supplierName').on('input', function() {
                var name = $(this).val();
                $('#summaryName').text(name || 'New Supplier');
                $('#summaryAvatar').text(initials(name));
            });
            $('#supplierCode').on('input', function() {
                $('#summaryCode').text($(this).val() || 'ID generated on save');
            });
            $('#supplierType').on('change', function() {
                $('#summaryType').text($(this).val() || '—');
            });
            $('#supplierStatus').on('change', function() {
                $('#summaryStatus').text($(this).val());
            });
            $('.market-check').on('change', function() {
                var markets = $('.market-check:checked').map(function() {
                    return this.value;
                }).get();
                $('#summaryMarkets').text(markets.length ? markets.join(', ') : '0 selected');
            });
            $('#apiEnabled').on('change', function() {
                var enabled = this.checked;
                $('#summaryApi').text(enabled ? 'Enabled' : 'Disabled').toggleClass('text-success', enabled).toggleClass('text-muted', !enabled);
                $('#apiFields').stop(true, true).slideToggle(180, enabled);
            });
            $('#integrationType').on('change', function() {
                $('#summaryIntegration').text($(this).val());
            });
            $('#environment').on('change', function() {
                $('#summaryEnvironment').text($(this).val());
            });
            $('#trafficStatus').on('change', function() {
                $('#summaryTraffic').text($(this).val());
            });
            $('#qualityStatus').on('change', function() {
                $('#summaryQuality').text($(this).val());
            });
            $('#supplierCpi, #currency').on('input change', function() {
                var amount = $('#supplierCpi').val();
                var currency = $('#currency').val();
                $('#summaryCpi').text(amount ? amount + ' ' + currency : '—');
            });
            /* ================================
            GENERATE DEMO SUPPLIER CODE
            ================================ */
            $('#supplierName').on('blur', function() {
                if($('#supplierCode').val().trim()) {
                    return;
                }
                var number = Math.floor(100000 + Math.random() * 900000);
                var code = 'SUP-' + String(number).padStart(6, '0');
                $('#supplierCode').val(code).trigger('input');
            });
            /* ================================
            DRAFT
            ================================ */
            $('#saveDraft').on('click', function() {
                var draft = {
                    supplier_name: $('#supplierName').val(),
                    supplier_id: $('#supplierCode').val(),
                    supplier_type: $('#supplierType').val(),
                    supplier_status: $('#supplierStatus').val(),
                    api_enabled: $('#apiEnabled').is(':checked'),
                    integration_type: $('#integrationType').val(),
                    environment: $('#environment').val(),
                    quality_status: $('#qualityStatus').val(),
                    traffic_status: $('#trafficStatus').val(),
                    default_cpi: $('#supplierCpi').val(),
                    currency: $('#currency').val()
                };
                localStorage.setItem('hbgSupplierDraft', JSON.stringify(draft));
                var button = $(this);
                button.html('<i class="fas fa-check mr-1"></i> Draft Saved');
                setTimeout(function() {
                    button.html('<i class="far fa-save mr-1"></i> Save Draft');
                }, 1800);
            });
            /* ================================
            SUBMIT
            ================================ */
            $('#supplierForm').on('submit', function(e) {
                e.preventDefault();
                var form = this;
                if(!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }
                /*
                * Production example:
                *
                * POST /api/suppliers
                *
                * The backend should:
                *
                * 1. Check Supplier.Create permission
                * 2. Validate master-data references
                * 3. Create supplier master
                * 4. Create structured contact records
                * 5. Create commercial-rate records
                * 6. Create initial integration record if enabled
                * 7. Create onboarding state
                * 8. Write audit log
                *
                * Supplier activation should ideally be a separate
                * controlled action rather than automatically activating
                * a newly created supplier.
                */
                $('#successModal').modal('show');
            });
        });
    </script>
    

<?php include("../footer.php") ?>