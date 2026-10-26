<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Supplier Details</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>suppliers/suppliers.php">Supplier</a></li>
                        <li class="breadcrumb-item active">SUP-000001</li>
                    </ol>
                </div>
            </div>
        </section>

        <div class="content client-details">

            <div class="card payslip-card position-relative flex-fill p-0 profile-card">
                <div class="profile-top"></div>
                <div class="profile-content">
                    <div class="row">
                        <div class="col-lg-7">
                            <div class="summary-avatar client-avatar"> PN </div>
                            <div class="client-main-info">
                                <div class="d-flex align-items-center flex-wrap">
                                    <h4 class="client-name mb-0">Panel Network Global <span class="status-badge ml-2">Active</span> <span class="status-badge event-info-badge">API Supplier</span></h4> 
                                </div>
                                <div class="client-meta"> 
                                    <span><i class="fas fa-fingerprint mr-1"></i>SUP-000001</span>
                                    <span><i class="fas fa-globe mr-1"></i>28 Markets</span>
                                    <span><i class="fas fa-plug mr-1"></i>REST API</span>
                                    <span><i class="fas fa-user-tie mr-1"></i>Priya K.</span>
                                </div>
                            </div>
                        </div>
                        <div class="col-lg-5 text-lg-right profile-actions">
                            <a href="supplier-performance.php?id=2001" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-chart-line"></i> Performance </a>
                            <a href="supplier-api-configuration.php?id=2001" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-plug"></i> API Configuration </a>
                            <button class="btn btn-primary border-radius btn-sm" data-toggle="modal" data-target="#editSupplierModal"><i class="far fa-edit"></i> Edit Supplier </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Traffic (30 Days)</div>
                            <div class="summary-value">182.4K</div>
                            <div class="summary-change green"><i class="fas fa-arrow-up"></i>8.7% vs previous 30d </div>
                            <div class="summary-icon primary"><i class="fas fa-sign-in-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Completes</div>
                            <div class="summary-value">61,240</div>
                            <div class="summary-change green">33.6% conversion </div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Quality Score</div>
                            <div class="summary-value">96.8</div>
                            <div class="summary-change green">Good classification </div>
                            <div class="summary-icon purple"><i class="fas fa-shield-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Gross Margin</div>
                            <div class="summary-value">31.4%</div>
                            <div class="summary-change">Current supplier contribution</div>
                            <div class="summary-icon warning"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- PROFILE TABS -->
            <div class="profile-tabs">
                <button class="profile-tab active" data-target="#overviewSection"> Overview </button>
                <button class="profile-tab" data-target="#contactsSection"> Contacts </button>
                <button class="profile-tab" data-target="#capabilitiesSection"> Capabilities </button>
                <button class="profile-tab" data-target="#commercialSection"> Commercials </button>
                <button class="profile-tab" data-target="#allocationSection"> Allocations </button>
                <button class="profile-tab" data-target="#qualitySection"> Quality </button>
                <button class="profile-tab" data-target="#documentsSection"> Documents </button>
                <button class="profile-tab" data-target="#historySection"> Notes & History </button>
            </div>

            <!-- OVERVIEW -->
            <div id="overviewSection" class="profile-section">
                <div class="row">

                    <!-- BUSINESS DETAILS -->
                    <div class="col-lg-4">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="far fa-building"></i> </div>
                                    <div>
                                        <h3 class="card-title">Supplier Profile</h3>
                                        <div class="section-subtitle"> Business and legal information </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="detail-row">
                                    <div class="detail-label"> HBG Supplier ID </div>
                                    <div class="detail-value"> SUP-000001 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Supplier Name </div>
                                    <div class="detail-value"> Panel Network Global </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Legal Name </div>
                                    <div class="detail-value"> Panel Network Global Inc. </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Supplier Type </div>
                                    <div class="detail-value"> API Supplier </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Headquarters </div>
                                    <div class="detail-value"> New York, United States </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Website </div>
                                    <div class="detail-value"> <a href="#">www.panelnetwork.example</a> </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Supply Manager </div>
                                    <div class="detail-value"> Priya K. </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Created </div>
                                    <div class="detail-value"> 18 Feb 2025 </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- INTEGRATION -->
                    <div class="col-lg-4">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-plug"></i> </div>
                                    <div>
                                        <h3 class="card-title">Integration</h3>
                                        <div class="section-subtitle"> Current supply-side API status </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="detail-row">
                                    <div class="detail-label"> API Enabled </div>
                                    <div class="detail-value text-success"> <i class="fas fa-check-circle mr-1"></i> Yes </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Integration </div>
                                    <div class="detail-value"> INT-000121 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Type </div>
                                    <div class="detail-value"> REST API </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> API Version </div>
                                    <div class="detail-value"> v1 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Environment </div>
                                    <div class="detail-value"> Production </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Integration Status </div>
                                    <div class="detail-value"> <span class="status-badge status-active">Active</span> </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Last Successful Call </div>
                                    <div class="detail-value"> 1 min ago </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Last Error </div>
                                    <div class="detail-value text-success"> None in last 24h </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- COMMERCIAL -->
                    <div class="col-lg-4">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-dollar-sign"></i> </div>
                                    <div>
                                        <h3 class="card-title">Commercial Summary</h3>
                                        <div class="section-subtitle"> Default supplier commercial configuration </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="detail-row">
                                    <div class="detail-label"> Default Supplier CPI </div>
                                    <div class="detail-value"> $2.85 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Currency </div>
                                    <div class="detail-value"> USD </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Payment Terms </div>
                                    <div class="detail-value"> Net 30 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Cost (30d) </div>
                                    <div class="detail-value"> $174,534 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Revenue Contribution </div>
                                    <div class="detail-value"> $254,423 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Gross Margin </div>
                                    <div class="detail-value text-success"> $79,889 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Margin % </div>
                                    <div class="detail-value text-success"> 31.4% </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Effective Since </div>
                                    <div class="detail-value"> 01 Jul 2026 </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- INTEGRATION HEALTH -->
                <div class="row mt-3">

                    <div class="col-lg-7 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="d-flex align-items-center justify-content-between">
                                    <div class="section-heading d-flex">
                                        <div class="section-icon green"> <i class="fas fa-heartbeat"></i> </div>
                                        <div>
                                            <h3 class="card-title">Integration Health</h3>
                                            <div class="section-subtitle"> Technical health for the primary supplier integration </div>
                                        </div>
                                    </div>
                                    <span class="status-badge status-active">Healthy</span> 
                                </div>
                            </div>
                            <div class="card-body py-2">
                                <div class="health-item">
                                    <div class="d-flex justify-content-between"> 
                                        <span class="health-name">API Success Rate</span> 
                                        <span class="health-value">99.97%</span> 
                                    </div>
                                    <div class="progress">
                                        <div class="progress-bar bg-success" style="width:99.97%"> </div>
                                    </div>
                                </div>
                                <div class="health-item">
                                    <div class="d-flex justify-content-between"> 
                                        <span class="health-name">Postback Delivery</span> 
                                        <span class="health-value">99.3%</span> 
                                    </div>
                                    <div class="progress">
                                        <div class="progress-bar bg-success" style="width:99.3%"> </div>
                                    </div>
                                </div>
                                <div class="health-item">
                                    <div class="d-flex justify-content-between"> 
                                        <span class="health-name">P95 API Latency</span> 
                                        <span class="health-value">218 ms</span> 
                                    </div>
                                </div>
                                <div class="health-item">
                                    <div class="d-flex justify-content-between"> 
                                        <span class="health-name">Authentication Failures (24h)</span> 
                                        <span class="health-value text-success">0</span> 
                                    </div>
                                </div>
                                <div class="health-item">
                                    <div class="d-flex justify-content-between"> 
                                        <span class="health-name">Failed API Calls (24h)</span> 
                                        <span class="health-value">12</span> 
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- QUALITY -->
                    <div class="col-lg-5 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-shield-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">Supplier Quality</h3>
                                        <div class="section-subtitle"> Supplier-level quality indicators </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="score-circle">
                                    <div class="score-number"> 96.8 </div>
                                    <div class="score-label"> QUALITY SCORE </div>
                                </div>
                                <div class="row">
                                    <div class="col-4">
                                        <div class="mini-stat">
                                            <div class="mini-stat-value"> 0.7% </div>
                                            <div class="mini-stat-label"> Fraud Rate </div>
                                        </div>
                                    </div>
                                    <div class="col-4">
                                        <div class="mini-stat">
                                            <div class="mini-stat-value"> 1.2% </div>
                                            <div class="mini-stat-label"> Security Terms </div>
                                        </div>
                                    </div>
                                    <div class="col-4">
                                        <div class="mini-stat">
                                            <div class="mini-stat-value"> 1.8% </div>
                                            <div class="mini-stat-label"> Client Reject </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="text-center mt-3"> 
                                    <span class="status-badge status-active">Good</span> 
                                    <span class="soft-badge ml-1">Low Risk</span> 
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CONTACTS -->
            <div id="contactsSection" class="profile-section" style="display:none">
                <div class="row">

                    <div class="col-lg-7 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="far fa-address-book"></i> </div>
                                    <div>
                                        <h3 class="card-title">Supplier Contacts</h3>
                                        <div class="section-subtitle"> Business, technical, finance, quality and operations contacts </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="contact-item">
                                    <div class="flex-grow-1">
                                        <div class="contact-type"> Primary Business Contact </div>
                                        <div class="contact-name"> James Miller </div>
                                        <div class="contact-detail"> VP Partnerships • james@panelnetwork.example • +1 212 555 0178 </div>
                                    </div> 
                                    <span class="status-badge status-active">Primary</span> 
                                </div>
                                <div class="contact-item">
                                    <div>
                                        <div class="contact-type"> Technical Contact </div>
                                        <div class="contact-name"> Sophia Lee </div>
                                        <div class="contact-detail"> Integration Lead • tech@panelnetwork.example </div>
                                    </div>
                                </div>
                                <div class="contact-item">
                                    <div>
                                        <div class="contact-type"> Finance Contact </div>
                                        <div class="contact-name"> Robert Brown </div>
                                        <div class="contact-detail"> Finance Manager • finance@panelnetwork.example </div>
                                    </div>
                                </div>
                                <div class="contact-item">
                                    <div>
                                        <div class="contact-type"> Quality Contact </div>
                                        <div class="contact-name"> Emma Morris </div>
                                        <div class="contact-detail"> Quality Director • quality@panelnetwork.example </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-lg-5 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-user-tie"></i> </div>
                                    <div>
                                        <h3 class="card-title">HBG Ownership</h3>
                                        <div class="section-subtitle"> Internal supplier ownership </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="detail-row">
                                    <div class="detail-label">Supply Manager</div>
                                    <div class="detail-value">Priya K.</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">API Owner</div>
                                    <div class="detail-value">Daniel M.</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Quality Owner</div>
                                    <div class="detail-value">Neha S.</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Finance Owner</div>
                                    <div class="detail-value">Rachel D.</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Escalation Owner</div>
                                    <div class="detail-value">Priya K.</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CAPABILITIES -->

            <div id="capabilitiesSection" class="profile-section" style="display:none">
                <div class="row">

                    <div class="col-lg-7 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-globe-americas"></i> </div>
                                    <div>
                                        <h3 class="card-title">Supply Capabilities</h3>
                                        <div class="section-subtitle"> Markets, languages, audience and device support </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="card-body">
                                <div class="capability-group">
                                    <div class="capability-title"> Primary Markets </div> 
                                    <span class="type-badge">United States</span> 
                                    <span class="type-badge">United Kingdom</span> 
                                    <span class="type-badge">Canada</span> 
                                    <span class="type-badge">Australia</span> 
                                    <span class="type-badge">Germany</span> 
                                    <span class="type-badge">France</span> 
                                    <span class="type-badge">India</span> 
                                    <span class="type-badge">Singapore</span> 
                                    <span class="type-badge">+20 more</span> 
                                </div>
                                <div class="capability-group">
                                    <div class="capability-title"> Languages </div> 
                                    <span class="type-badge">English</span> 
                                    <span class="type-badge">German</span> 
                                    <span class="type-badge">French</span> 
                                    <span class="type-badge">Spanish</span> 
                                    <span class="type-badge">Hindi</span> 
                                </div>
                                <div class="capability-group">
                                    <div class="capability-title"> Device Support </div> 
                                    <span class="type-badge"><i class="fas fa-check"></i> Desktop</span> 
                                    <span class="type-badge"><i class="fas fa-check"></i> Mobile</span> 
                                    <span class="type-badge"><i class="fas fa-check"></i> Tablet</span> 
                                </div>
                                <div class="capability-group">
                                    <div class="capability-title"> Audience Capabilities </div> 
                                    <span class="type-badge"><i class="fas fa-check"></i> B2C</span> 
                                    <span class="type-badge"><i class="fas fa-check"></i> B2B</span> 
                                    <span class="type-badge">Consumer</span> 
                                    <span class="type-badge">Healthcare</span> 
                                    <span class="type-badge">Technology</span> 
                                    <span class="type-badge">Business Decision Makers</span> 
                                </div>
                            </div>

                        </div>
                    </div>

                    <div class="col-lg-5 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-tachometer-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">Capacity & Traffic</h3>
                                        <div class="section-subtitle"> Default supplier-wide controls </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="detail-row">
                                    <div class="detail-label">Traffic Status</div>
                                    <div class="detail-value text-success">Enabled</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Estimated Daily Capacity</div>
                                    <div class="detail-value">85,000</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Daily Traffic Cap</div>
                                    <div class="detail-value">50,000</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Hourly Traffic Cap</div>
                                    <div class="detail-value">5,000</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Default Priority</div>
                                    <div class="detail-value">High</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Current 24h Traffic</div>
                                    <div class="detail-value">42,846</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- COMMERCIALS -->
            <div id="commercialSection" class="profile-section" style="display:none">

                <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                    <div class="card-header">
                        <div class="section-heading d-flex">
                            <div class="section-icon orange"> <i class="fas fa-file-invoice-dollar"></i> </div>
                            <div>
                                <h3 class="card-title">Commercial Terms</h3>
                                <div class="section-subtitle"> Current and historical supplier commercial rates </div>
                            </div>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table custom-table">
                            <thead>
                                <tr>
                                    <th>Rate Type</th>
                                    <th>Scope</th>
                                    <th>Rate</th>
                                    <th>Currency</th>
                                    <th>Effective From</th>
                                    <th>Effective To</th>
                                    <th>Status</th>
                                    <th>Updated By</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Default CPI</td>
                                    <td>Global</td>
                                    <td><strong>$2.85</strong></td>
                                    <td>USD</td>
                                    <td>01 Jul 2026</td>
                                    <td>—</td>
                                    <td> <span class="status-badge status-active">Active</span> </td>
                                    <td>Priya K.</td>
                                </tr>
                                <tr>
                                    <td>Country CPI</td>
                                    <td>United States</td>
                                    <td><strong>$3.20</strong></td>
                                    <td>USD</td>
                                    <td>01 Aug 2026</td>
                                    <td>—</td>
                                    <td> <span class="status-badge status-active">Active</span> </td>
                                    <td>Priya K.</td>
                                </tr>
                                <tr>
                                    <td>Country CPI</td>
                                    <td>United Kingdom</td>
                                    <td><strong>$3.05</strong></td>
                                    <td>USD</td>
                                    <td>01 Aug 2026</td>
                                    <td>—</td>
                                    <td> <span class="status-badge status-active">Active</span> </td>
                                    <td>Priya K.</td>
                                </tr>
                                <tr>
                                    <td>Default CPI</td>
                                    <td>Global</td>
                                    <td>$2.65</td>
                                    <td>USD</td>
                                    <td>01 Jan 2026</td>
                                    <td>30 Jun 2026</td>
                                    <td> <span class="soft-badge">Expired</span> </td>
                                    <td>Mark T.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
            
            <!-- ALLOCATIONS -->
            <div id="allocationSection" class="profile-section" style="display:none">

                <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                    <div class="card-header">
                        <div class="d-flex align-items-center justify-content-between">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-project-diagram"></i> </div>
                                <div>
                                    <h3 class="card-title">Survey Allocations</h3>
                                    <div class="section-subtitle"> Current surveys this supplier is permitted to access </div>
                                </div>
                            </div>
                            <a href="routing-allocation.php?supplier=2001" class="btn btn-light-custom btn-sm">Manage Allocations</a> 
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table custom-table">
                            <thead>
                                <tr>
                                    <th>Allocation</th>
                                    <th>Survey</th>
                                    <th>Country</th>
                                    <th>Supplier CPI</th>
                                    <th>Daily Cap</th>
                                    <th>Priority</th>
                                    <th>Allocation %</th>
                                    <th>Quality Threshold</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>ALC-001284</td>
                                    <td> <a class="table-link" href="#">SUR-004812</a>
                                        <div class="text-muted" style="font-size:9px"> Consumer Technology Study </div>
                                    </td>
                                    <td>United States</td>
                                    <td>$3.10</td>
                                    <td>4,000</td>
                                    <td>1</td>
                                    <td>40%</td>
                                    <td>90</td>
                                    <td> <span class="status-badge status-active">Active</span> </td>
                                </tr>
                                <tr>
                                    <td>ALC-001291</td>
                                    <td> <a class="table-link" href="#">SUR-004826</a>
                                        <div class="text-muted" style="font-size:9px"> Brand Awareness Q4 </div>
                                    </td>
                                    <td>United Kingdom</td>
                                    <td>$2.95</td>
                                    <td>2,500</td>
                                    <td>2</td>
                                    <td>30%</td>
                                    <td>90</td>
                                    <td> <span class="status-badge status-active">Active</span> </td>
                                </tr>
                                <tr>
                                    <td>ALC-001309</td>
                                    <td> <a class="table-link" href="#">SUR-004851</a>
                                        <div class="text-muted" style="font-size:9px"> Digital Banking Research </div>
                                    </td>
                                    <td>Canada</td>
                                    <td>$3.25</td>
                                    <td>1,500</td>
                                    <td>2</td>
                                    <td>25%</td>
                                    <td>92</td>
                                    <td> <span class="status-badge status-active">Active</span> </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            <!-- QUALITY -->
            <div id="qualitySection" class="profile-section" style="display:none">
                <div class="row">

                    <div class="col-lg-4 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-award"></i> </div>
                                    <div>
                                        <h3 class="card-title">Quality Classification</h3>
                                        <div class="section-subtitle"> Current supplier quality status </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="score-circle">
                                    <div class="score-number">96.8</div>
                                    <div class="score-label">QUALITY</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Quality Status</div>
                                    <div class="detail-value text-success">Good</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Risk</div>
                                    <div class="detail-value">Low</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Minimum Threshold</div>
                                    <div class="detail-value">90</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-lg-8 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon red"> <i class="fas fa-exclamation-triangle"></i> </div>
                                    <div>
                                        <h3 class="card-title">Quality Indicators</h3>
                                        <div class="section-subtitle"> Recent quality and security performance </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="mini-stat">
                                            <div class="mini-stat-value">0.7%</div>
                                            <div class="mini-stat-label">Fraud Rate</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="mini-stat">
                                            <div class="mini-stat-value">0.3%</div>
                                            <div class="mini-stat-label">Duplicate Rate</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="mini-stat">
                                            <div class="mini-stat-value">1.2%</div>
                                            <div class="mini-stat-label">Security Terms</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="mini-stat">
                                            <div class="mini-stat-value">1.8%</div>
                                            <div class="mini-stat-label">Client Rejects</div>
                                        </div>
                                    </div>
                                </div>
                                <hr>
                                <div class="detail-row">
                                    <div class="detail-label">VPN / Proxy Events (30d)</div>
                                    <div class="detail-value">284</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Manual Review Events</div>
                                    <div class="detail-value">21</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Open Quality Alerts</div>
                                    <div class="detail-value text-success">0</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Last Quality Review</div>
                                    <div class="detail-value">18 Sep 2026 • Neha S.</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- DOCUMENTS -->
            <div id="documentsSection" class="profile-section" style="display:none">
                <div class="row">

                    <div class="col-lg-7 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="d-flex align-items-center justify-content-between">
                                    <div class="section-heading d-flex">
                                        <div class="section-icon purple"> <i class="far fa-folder-open"></i> </div>
                                        <div>
                                            <h3 class="card-title">Supplier Documents</h3>
                                            <div class="section-subtitle"> RFI, agreements, compliance and API references </div>
                                        </div>
                                    </div>
                                    <button class="btn btn-light-custom btn-sm"> <i class="fas fa-upload mr-1"></i> Add Document </button>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="document-item">
                                    <div class="document-info">
                                        <div class="section-icon purple"> <i class="far fa-file-pdf"></i> </div>
                                        <div>
                                            <div class="document-name"> Vendor Service Agreement </div>
                                            <div class="document-meta"> VSA • PDF • Updated 12 Jan 2026 </div>
                                        </div>
                                    </div>
                                    <button class="btn btn-light-custom btn-sm"> <i class="fas fa-download p-0"></i> </button>
                                </div>
                                <div class="document-item">
                                    <div class="document-info">
                                        <div class="section-icon purple"> <i class="far fa-file-alt"></i> </div>
                                        <div>
                                            <div class="document-name"> Supplier RFI </div>
                                            <div class="document-meta"> RFI • PDF • Updated 05 Dec 2025 </div>
                                        </div>
                                    </div>
                                    <button class="btn btn-light-custom btn-sm"> <i class="fas fa-download p-0"></i> </button>
                                </div>
                                <div class="document-item">
                                    <div class="document-info">
                                        <div class="section-icon purple"> <i class="fas fa-code"></i> </div>
                                        <div>
                                            <div class="document-name"> Supply API Specification v1.4 </div>
                                            <div class="document-meta"> API Documentation • Updated 01 Sep 2026 </div>
                                        </div>
                                    </div>
                                    <button class="btn btn-light-custom btn-sm"> <i class="fas fa-download p-0"></i> </button>
                                </div>
                                <div class="document-item">
                                    <div class="document-info">
                                        <div class="section-icon purple"> <i class="fas fa-shield-alt"></i> </div>
                                        <div>
                                            <div class="document-name"> Compliance Documentation </div>
                                            <div class="document-meta"> Compliance • Updated 08 Aug 2026 </div>
                                        </div>
                                    </div>
                                    <button class="btn btn-light-custom btn-sm"> <i class="fas fa-download p-0"></i> </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-lg-5 mb-3">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-check-double"></i> </div>
                                    <div>
                                        <h3 class="card-title">Compliance</h3>
                                        <div class="section-subtitle"> Supplier onboarding compliance state </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="card-body">
                                <div class="detail-row">
                                    <div class="detail-label">Due Diligence</div>
                                    <div class="detail-value text-success">Approved</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Commercial Approval</div>
                                    <div class="detail-value text-success">Approved</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">VSA</div>
                                    <div class="detail-value text-success">Signed</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">API Certification</div>
                                    <div class="detail-value text-success">Certified</div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Production Activation</div>
                                    <div class="detail-value text-success">Completed</div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <!-- HISTORY -->
            <div id="historySection" class="profile-section" style="display:none">
                <div class="row">

                    <div class="col-lg-5">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                            <div class="card-header">
                                <div class="d-flex align-items-center justify-content-between">
                                    <div class="section-heading d-flex">
                                        <div class="section-icon orange"> <i class="far fa-sticky-note"></i> </div>
                                        <div>
                                            <h3 class="card-title">Operational Notes</h3>
                                            <div class="section-subtitle"> Internal HBG notes </div>
                                        </div>
                                    </div>
                                    <button id="editNotes" class="btn btn-light-custom btn-sm"> <i class="far fa-edit p-0"></i> </button>
                                </div>
                            </div>
                            <div class="card-body">
                                <div id="notesDisplay" class="notes-text"> Strategic supply partner with strong US, UK and Canadian consumer coverage. Good historical quality and conversion. Use quality threshold 90+ for premium client allocations. Coordinate material pricing changes with Supply and Finance. </div>
                                <div id="notesEditor" style="display:none">
                                    <textarea id="notesTextarea" rows="4" class="form-control">Strategic supply partner with strong US, UK and Canadian consumer coverage. Good historical quality and conversion. Use quality threshold 90+ for premium client allocations. Coordinate material pricing changes with Supply and Finance.</textarea>
                                    <div class="text-right mt-2">
                                        <button id="cancelNotes" class="btn btn-light-custom btn-sm"> Cancel </button>
                                        <button id="saveNotes" class="btn btn-primary border-radius btn-sm ml-1"> Save </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-lg-7">
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                            <div class="card-header">
                                <div class="d-flex align-items-center justify-content-between">
                                    <div class="section-heading d-flex">
                                        <div class="section-icon"> <i class="fas fa-history"></i> </div>
                                        <div>
                                            <h3 class="card-title">Recent Supplier Activity</h3>
                                            <div class="section-subtitle"> Business and configuration changes </div>
                                        </div>
                                    </div>
                                    <a href="supplier-activity.php?id=2001" class="btn btn-light-custom btn-sm">
                                        View All
                                    </a>
                                </div>
                            </div>
                            <div class="card-body">
                                <ul class="activity-list">
                                    <li class="activity-item">
                                        <div class="activity-icon"> <i class="fas fa-project-diagram"></i> </div>
                                        <div>
                                            <div class="activity-title"> New survey allocation created </div>
                                            <div class="activity-desc"> SUR-004851 • 25% allocation • Daily cap 1,500 </div>
                                            <div class="activity-time"> 24 minutes ago • Priya K. </div>
                                        </div>
                                    </li>
                                    <li class="activity-item">
                                        <div class="activity-icon" style="background:#e7f8ef;color:#19a963"> <i class="fas fa-check"></i> </div>
                                        <div>
                                            <div class="activity-title"> Integration health check passed </div>
                                            <div class="activity-desc"> INT-000121 • Production • All required endpoints healthy </div>
                                            <div class="activity-time"> 1 hour ago • System </div>
                                        </div>
                                    </li>
                                    <li class="activity-item">
                                        <div class="activity-icon" style="background:#fff3dd;color:#e09a13"> <i class="fas fa-dollar-sign"></i> </div>
                                        <div>
                                            <div class="activity-title"> Country CPI updated </div>
                                            <div class="activity-desc"> United States • $3.00 → $3.20 </div>
                                            <div class="activity-time"> 2 days ago • Priya K. </div>
                                        </div>
                                    </li>
                                    <li class="activity-item">
                                        <div class="activity-icon" style="background:#f1ecff;color:#7950df"> <i class="fas fa-key"></i> </div>
                                        <div>
                                            <div class="activity-title"> Production credential rotated </div>
                                            <div class="activity-desc"> Credential reference CRD-000284 </div>
                                            <div class="activity-time"> 5 days ago • Daniel M. </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
        </div>
    </div>

    <!-- EDIT SUPPLIER MODAL -->
    <div class="modal fade" id="editSupplierModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Edit Supplier</h5> 
                        <small class="text-muted">Update supplier master information.</small> 
                    </div>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="editSupplierForm">
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Supplier Name</label>
                                    <input type="text" class="form-control" value="Panel Network Global" required> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>HBG Supplier ID</label>
                                    <input type="text" class="form-control" value="SUP-000001" readonly> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Status</label>
                                    <select class="custom-select">
                                        <option selected>Active</option>
                                        <option>Pending</option>
                                        <option>Inactive</option>
                                        <option>Suspended</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Legal Name</label>
                                    <input type="text" class="form-control" value="Panel Network Global Inc."> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Supplier Type</label>
                                    <select class="custom-select">
                                        <option selected>API Supplier</option>
                                        <option>Panel Provider</option>
                                        <option>Affiliate</option>
                                        <option>Publisher</option>
                                        <option>Sample Provider</option>
                                        <option>Network Partner</option>
                                        <option>HBG-Owned Panel</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Supply Manager</label>
                                    <select class="custom-select">
                                        <option selected>Priya K.</option>
                                        <option>Alex R.</option>
                                        <option>Mark T.</option>
                                        <option>Sarah L.</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Website</label>
                                    <input type="url" class="form-control" value="https://www.panelnetwork.example">
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Traffic Status</label>
                                    <select class="custom-select">
                                        <option selected>Enabled</option>
                                        <option>Restricted</option>
                                        <option>Paused</option>
                                        <option>Blocked</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Quality Status</label>
                                    <select class="custom-select">
                                        <option selected>Good</option>
                                        <option>Watch</option>
                                        <option>Risk</option>
                                        <option>Pending</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                        <button type="submit" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-save"></i> Save Changes </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /*
            * Preserve supplier ID across module links.
            */
            var params = new URLSearchParams(window.location.search);
            var supplierId = params.get('id') || '2001';
            /*
            * Tabs
            */
            $('.profile-tab').on('click', function() {
                var target = $(this).data('target');
                $('.profile-tab').removeClass('active');
                $(this).addClass('active');
                $('.profile-section').hide();
                $(target).show();
            });
            /*
            * Notes
            */
            $('#editNotes').on('click', function() {
                $('#notesDisplay').hide();
                $('#notesEditor').show();
            });
            $('#cancelNotes').on('click', function() {
                $('#notesEditor').hide();
                $('#notesDisplay').show();
            });
            $('#saveNotes').on('click', function() {
                var value = $('#notesTextarea').val();
                $('#notesDisplay').text(value);
                $('#notesEditor').hide();
                $('#notesDisplay').show();
                /*
                * Production:
                *
                * POST /api/suppliers/{id}/notes
                *
                * Every note modification should create
                * an appropriate audit record.
                */
            });
            /*
            * Edit supplier
            */
            $('#editSupplierForm').on('submit', function(e) {
                e.preventDefault();
                if(!this.checkValidity()) {
                    this.reportValidity();
                    return;
                }
                /*
                * Production:
                *
                * PATCH /api/suppliers/{supplierId}
                *
                * Backend should enforce Supplier.Edit
                * and write an Audit Log containing:
                *
                * - user
                * - supplier
                * - action
                * - previous values
                * - new values
                * - timestamp
                * - correlation ID
                */
                $('#editSupplierModal').modal('hide');
                alert('Supplier information updated.');
            });
        });
    </script>

<?php include("../footer.php") ?>