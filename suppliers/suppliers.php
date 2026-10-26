<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="client-info d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-users"></i> </div>
                        <div> 
                            <h6 class="client-name mb-0">Suppliers</h6>
                            <div class="client-meta"> Manage supply partners, integrations, quality, traffic and commercial performance. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button id="exportSuppliers" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="supplier-add.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-plus"></i> Add Supplier
                        </a>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Total Suppliers </div>
                            <div class="summary-value"> 86 </div>
                            <div class="summary-change"> All approved supply sources </div>
                            <div class="summary-icon primary"><i class="fas fa-users"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Suppliers </div>
                            <div class="summary-value"> 71 </div>
                            <div class="summary-change text-success"> 82.6% currently active </div>
                            <div class="summary-icon green"><i class="fas fa-check"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Quality Watch </div>
                            <div class="summary-value"> 6 </div>
                            <div class="summary-change text-warning"> Requires supply review </div>
                            <div class="summary-icon warning"><i class="fas fa-exclamation-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Integration Issues </div>
                            <div class="summary-value"> 6 </div>
                            <div class="summary-change text-danger"> Degraded / unavailable APIs </div>
                            <div class="summary-icon danger"><i class="fas fa-heartbeat"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-truck-loading"></i> </div>
                        <div>
                            <h3 class="card-title">Supplier Directory</h3>
                            <div class="section-subtitle"> Operational, integration, quality and commercial supplier overview </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md"> 
                                <input id="supplierSearch" class="form-control" placeholder="Search supplier, ID, country, manager...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select">
                                <option value=""> All Types </option>
                                <option>API Supplier</option>
                                <option>Panel Provider</option>
                                <option>Affiliate</option>
                                <option>Publisher</option>
                                <option>Sample Provider</option>
                                <option>Network Partner</option>
                                <option>HBG-Owned Panel</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Active</option>
                                <option>Pending</option>
                                <option>Inactive</option>
                                <option>Suspended</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="qualityFilter" class="custom-select">
                                <option value=""> All Quality </option>
                                <option>Good</option>
                                <option>Watch</option>
                                <option>Risk</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i> Reset </button>
                        </div>
                    </div>
                </div>
                <!-- TABLE -->
                <div class="table-responsive">
                    <table id="supplierTable" class="table custom-table">
                        <thead>
                            <tr>
                                <th>Supplier</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Markets</th>
                                <th>Integration</th>
                                <th>API Health</th>
                                <th>Traffic (30d)</th>
                                <th>Completes</th>
                                <th>Conversion</th>
                                <th>Quality</th>
                                <th>Default CPI</th>
                                <th>Margin</th>
                                <th>Supply Manager</th>
                                <th>Last Activity</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- SUPPLIER 1 -->
                            <tr data-id="2001">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> Panel Network Global </div>
                                            <div class="supplier-id"> SUP-000001 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">API Supplier</span> </td>
                                <td> <span class="status-badge status-active">Active</span> </td>
                                <td> <span class="market-count">28</span>
                                    <div class="sub-value"> US, UK, CA +25 </div>
                                </td>
                                <td> REST API <div class="sub-value"> Production </div>
                                </td>
                                <td>
                                    <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div>
                                    <div class="sub-value"> 218 ms </div>
                                </td>
                                <td> <strong>182.4K</strong> </td>
                                <td> <strong>61,240</strong> </td>
                                <td> <span class="text-success">33.6%</span> </td>
                                <td> <span class="status-pill success">96.8 • Good</span> </td>
                                <td> $2.85 <div class="sub-value">USD</div>
                                </td>
                                <td> <span class="text-success">31.4%</span> </td>
                                <td>Priya K.</td>
                                <td> 2 min ago
                                    <div class="sub-value"> API traffic </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2001" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2001" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-api-configuration.php?id=2001" class="dropdown-item"> <i class="fas fa-plug"></i> API Configuration </a>
                                            <a href="supplier-performance.php?id=2001" class="dropdown-item"> <i class="fas fa-chart-line"></i> Performance </a>
                                            <a href="supplier-activity.php?id=2001" class="dropdown-item"> <i class="fas fa-history"></i> Activity </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-danger change-status" data-id="2001" data-name="Panel Network Global" data-action="deactivate"> <i class="fas fa-ban"></i> Deactivate </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SUPPLIER 2 -->
                            <tr data-id="2002">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> Insight Supply Ltd. </div>
                                            <div class="supplier-id"> SUP-000002 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">Panel Provider</span> </td>
                                <td> <span class="status-badge status-active">Active</span> </td>
                                <td> <span class="market-count">16</span>
                                    <div class="sub-value"> US, CA, AU +13 </div>
                                </td>
                                <td> REST API <div class="sub-value"> Production </div>
                                </td>
                                <td>
                                    <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div>
                                    <div class="sub-value"> 286 ms </div>
                                </td>
                                <td><strong>94.2K</strong></td>
                                <td><strong>29,956</strong></td>
                                <td> <span class="text-success">31.8%</span> </td>
                                <td> <span class="status-pill success">94.5 • Good</span> </td>
                                <td> $3.10
                                    <div class="sub-value">USD</div>
                                </td>
                                <td> <span class="text-success">28.7%</span> </td>
                                <td>Mark T.</td>
                                <td> 5 min ago
                                    <div class="sub-value"> Survey request </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2002" class="btn action-btn"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2002" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-performance.php?id=2002" class="dropdown-item"> <i class="fas fa-chart-line"></i> Performance </a>
                                            <a href="supplier-activity.php?id=2002" class="dropdown-item"> <i class="fas fa-history"></i> Activity </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-danger change-status" data-id="2002" data-name="Insight Supply Ltd." data-action="deactivate"> <i class="fas fa-ban"></i> Deactivate </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SUPPLIER 3 -->
                            <tr data-id="2003">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> Audience Hub </div>
                                            <div class="supplier-id"> SUP-000003 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">
                                                        API Supplier
                                                    </span> </td>
                                <td> <span class="status-badge status-active">
                                                        Active
                                                    </span> </td>
                                <td> <span class="market-count">12</span>
                                    <div class="sub-value"> IN, SG, MY +9 </div>
                                </td>
                                <td> REST API
                                    <div class="sub-value"> Production </div>
                                </td>
                                <td>
                                    <div class="health health-degraded"> <span class="health-dot"></span> Degraded </div>
                                    <div class="sub-value"> 682 ms </div>
                                </td>
                                <td><strong>71.6K</strong></td>
                                <td><strong>16,038</strong></td>
                                <td> <span class="text-warning">
                                                        22.4%
                                                    </span> </td>
                                <td> <span class="status-pill warning">
                                                        87.2 • Watch
                                                    </span> </td>
                                <td> $2.25
                                    <div class="sub-value">USD</div>
                                </td>
                                <td> <span class="text-warning">
                                                        18.6%
                                                    </span> </td>
                                <td>Priya K.</td>
                                <td> 1 min ago
                                    <div class="sub-value"> API traffic </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2003" class="btn action-btn"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2003" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-api-configuration.php?id=2003" class="dropdown-item"> <i class="fas fa-plug"></i> API Configuration </a>
                                            <a href="supplier-performance.php?id=2003" class="dropdown-item"> <i class="fas fa-chart-line"></i> Performance </a>
                                            <a href="supplier-activity.php?id=2003" class="dropdown-item"> <i class="fas fa-history"></i> Activity </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-danger change-status" data-id="2003" data-name="Audience Hub" data-action="deactivate"> <i class="fas fa-ban"></i> Deactivate </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SUPPLIER 4 -->
                            <tr data-id="2004">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> Research Panel Co. </div>
                                            <div class="supplier-id"> SUP-000004 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">
                                                        Panel Provider
                                                    </span> </td>
                                <td> <span class="status-badge status-active">
                                                        Active
                                                    </span> </td>
                                <td> <span class="market-count">9</span>
                                    <div class="sub-value"> UK, DE, FR +6 </div>
                                </td>
                                <td> Redirect
                                    <div class="sub-value"> URL based </div>
                                </td>
                                <td>
                                    <div class="health health-na"> <span class="health-dot"></span> N/A </div>
                                </td>
                                <td><strong>48.3K</strong></td>
                                <td><strong>17,919</strong></td>
                                <td> <span class="text-success">
                                                        37.1%
                                                    </span> </td>
                                <td> <span class="status-pill success">
                                                        97.1 • Good
                                                    </span> </td>
                                <td> €2.90
                                    <div class="sub-value">EUR</div>
                                </td>
                                <td> <span class="text-success">
                                                        34.2%
                                                    </span> </td>
                                <td>Sarah L.</td>
                                <td> 8 min ago
                                    <div class="sub-value"> Respondent entry </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2004" class="btn action-btn"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2004" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-performance.php?id=2004" class="dropdown-item"> <i class="fas fa-chart-line"></i> Performance </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-danger change-status" data-id="2004" data-name="Research Panel Co." data-action="deactivate"> <i class="fas fa-ban"></i> Deactivate </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SUPPLIER 5 -->
                            <tr data-id="2005">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> Mobile Pulse </div>
                                            <div class="supplier-id"> SUP-000005 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">
                                                        Affiliate
                                                    </span> </td>
                                <td> <span class="status-badge status-active">
                                                        Active
                                                    </span> </td>
                                <td> <span class="market-count">7</span>
                                    <div class="sub-value"> US, BR, MX +4 </div>
                                </td>
                                <td> Postback
                                    <div class="sub-value"> Tracking </div>
                                </td>
                                <td>
                                    <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div>
                                </td>
                                <td><strong>35.9K</strong></td>
                                <td><strong>9,190</strong></td>
                                <td> <span class="text-warning">
                                                        25.6%
                                                    </span> </td>
                                <td> <span class="status-pill warning">
                                                        89.4 • Watch
                                                    </span> </td>
                                <td> $2.10
                                    <div class="sub-value">USD</div>
                                </td>
                                <td> <span class="text-success">
                                                        26.9%
                                                    </span> </td>
                                <td>Alex R.</td>
                                <td> 12 min ago
                                    <div class="sub-value"> Postback </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2005" class="btn action-btn"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2005" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-performance.php?id=2005" class="dropdown-item"> <i class="fas fa-chart-line"></i> Performance </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SUPPLIER 6 -->
                            <tr data-id="2006">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> Digital Sample Network </div>
                                            <div class="supplier-id"> SUP-000006 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">Network Partner</span> </td>
                                <td> <span class="status-badge event-failed">Suspended</span> </td>
                                <td> <span class="market-count">14</span>
                                    <div class="sub-value"> Global coverage </div>
                                </td>
                                <td> REST API
                                    <div class="sub-value"> Production </div>
                                </td>
                                <td>
                                    <div class="health health-offline"> <span class="health-dot"></span> Restricted </div>
                                </td>
                                <td><strong>12.8K</strong></td>
                                <td><strong>1,997</strong></td>
                                <td> <span class="text-danger">
                                                        15.6%
                                                    </span> </td>
                                <td> <span class="status-pill danger">
                                                        71.3 • Risk
                                                    </span> </td>
                                <td> $1.90
                                    <div class="sub-value">USD</div>
                                </td>
                                <td> <span class="text-danger">
                                                        8.4%
                                                    </span> </td>
                                <td>Priya K.</td>
                                <td> 2 days ago
                                    <div class="sub-value"> Suspended </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2006" class="btn action-btn"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2006" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-performance.php?id=2006" class="dropdown-item"> <i class="fas fa-chart-line"></i> Performance </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-success change-status" data-id="2006" data-name="Digital Sample Network" data-action="activate"> <i class="fas fa-check"></i> Activate </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SUPPLIER 7 -->
                            <tr data-id="2007">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> HBG Consumer Panel </div>
                                            <div class="supplier-id"> SUP-000007 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">
                                                        HBG-Owned Panel
                                                    </span> </td>
                                <td> <span class="status-badge status-active">
                                                        Active
                                                    </span> </td>
                                <td> <span class="market-count">6</span>
                                    <div class="sub-value"> IN, US, UK +3 </div>
                                </td>
                                <td> Internal
                                    <div class="sub-value"> HBG Panel </div>
                                </td>
                                <td>
                                    <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div>
                                    <div class="sub-value"> 96 ms </div>
                                </td>
                                <td><strong>126.7K</strong></td>
                                <td><strong>48,653</strong></td>
                                <td> <span class="text-success">
                                                        38.4%
                                                    </span> </td>
                                <td> <span class="status-pill success">
                                                        98.1 • Good
                                                    </span> </td>
                                <td> $1.45
                                    <div class="sub-value">Internal Cost</div>
                                </td>
                                <td> <span class="text-success">
                                                        47.8%
                                                    </span> </td>
                                <td>Neha S.</td>
                                <td> 30 sec ago
                                    <div class="sub-value"> Respondent entry </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2007" class="btn action-btn"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2007" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-performance.php?id=2007" class="dropdown-item"> <i class="fas fa-chart-line"></i> Performance </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SUPPLIER 8 -->
                            <tr data-id="2008">
                                <td>
                                    <div class="supplier-cell d-flex">
                                        <div>
                                            <div class="supplier-name"> NextGen Panels </div>
                                            <div class="supplier-id"> SUP-000008 </div>
                                        </div>
                                    </div>
                                </td>
                                <td> <span class="type-badge">
                                                        Sample Provider
                                                    </span> </td>
                                <td> <span class="status-badge event-warning">
                                                        Pending
                                                    </span> </td>
                                <td> <span class="market-count">11</span>
                                    <div class="sub-value"> Onboarding </div>
                                </td>
                                <td> REST API
                                    <div class="sub-value"> Sandbox </div>
                                </td>
                                <td>
                                    <div class="health health-degraded"> <span class="health-dot"></span> Testing </div>
                                </td>
                                <td>—</td>
                                <td>—</td>
                                <td>—</td>
                                <td> <span class="status-pill warning">
                                                        Pending
                                                    </span> </td>
                                <td> $2.70
                                    <div class="sub-value">USD</div>
                                </td>
                                <td>—</td>
                                <td>Alex R.</td>
                                <td> 1 hour ago
                                    <div class="sub-value"> Sandbox test </div>
                                </td>
                                <td class="text-right">
                                    <a href="supplier-details.php?id=2008" class="btn action-btn"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="supplier-details.php?id=2008" class="dropdown-item"> <i class="far fa-id-card"></i> Supplier Details </a>
                                            <a href="supplier-api-configuration.php?id=2008" class="dropdown-item"> <i class="fas fa-plug"></i> API Configuration </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-success change-status" data-id="2008" data-name="NextGen Panels" data-action="activate"> <i class="fas fa-check"></i> Activate </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        STATUS CONFIRMATION MODAL
    ========================================================= -->
    <div class="modal fade" id="statusModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="statusModalTitle">Change Supplier Status</h5> 
                        <small class="text-muted">Supplier lifecycle changes are audited.</small> 
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p id="statusMessage" class="mb-3"> </p>
                    <div class="form-group">
                        <label style="font-size:12px;color:#59637a;"> Reason </label>
                        <textarea id="statusReason" class="form-control" rows="3" style="height:auto" placeholder="Enter reason for this status change..."></textarea>
                    </div>
                    <div class="alert alert-warning mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> In production this action should check <strong>Supplier.Activate</strong> / <strong>Supplier.Deactivate</strong> permission and write an immutable audit record. </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button id="confirmStatusChange" class="btn btn-primary border-radius"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            DATATABLE
            ===================================================== */
            var table = $('#supplierTable').DataTable({
                pageLength: 10,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [0, 'asc']
                ],
                columnDefs: [{
                    targets: 14,
                    orderable: false,
                    searchable: false
                }],
                /*
                * Default DataTables search field is hidden because
                * this page uses custom filters.
                */
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No suppliers available.',
                    zeroRecords: 'No suppliers match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ suppliers',
                    infoEmpty: 'Showing 0 suppliers',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });
            /* =====================================================
            CUSTOM SEARCH
            ===================================================== */
            var searchTimer;
            $('#supplierSearch').on('input', function() {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function() {
                    table.search(value).draw();
                }, 250);
            });
            /* =====================================================
            EXACT COLUMN FILTER HELPER
            ===================================================== */
            function exactColumnFilter(column, value) {
                var safeValue = $.fn.dataTable.util.escapeRegex(value);
                table.column(column).search(safeValue ? '^' + safeValue + '$' : '', true, false).draw();
            }
            /* Type = column 1 */
            $('#typeFilter').on('change', function() {
                exactColumnFilter(1, $(this).val());
            });
            /*
            * Status column includes badge markup but DataTables
            * strips HTML for searching.
            */
            $('#statusFilter').on('change', function() {
                exactColumnFilter(2, $(this).val());
            });
            /*
            * Quality values contain score + classification,
            * therefore use simple search instead of exact match.
            */
            $('#qualityFilter').on('change', function() {
                table.column(9).search($(this).val()).draw();
            });
            /* =====================================================
            RESET
            ===================================================== */
            $('#resetFilters').on('click', function() {
                clearTimeout(searchTimer);
                $('#supplierSearch').val('');
                $('#typeFilter').val('');
                $('#statusFilter').val('');
                $('#qualityFilter').val('');
                table.search('');
                table.columns().search('');
                table.order([
                    [0, 'asc']
                ]).draw();
            });
            /* =====================================================
            SUPPLIER STATUS
            ===================================================== */
            var pendingStatus = null;
            $(document).on('click', '.change-status', function() {
                pendingStatus = {
                    id: $(this).data('id'),
                    name: $(this).data('name'),
                    action: $(this).data('action')
                };
                var actionText = pendingStatus.action === 'activate' ? 'activate' : 'deactivate';
                $('#statusModalTitle').text(actionText === 'activate' ? 'Activate Supplier' : 'Deactivate Supplier');
                $('#statusMessage').html('Are you sure you want to <strong>' + actionText + '</strong> <strong>' + $('<div>').text(pendingStatus.name).html() + '</strong>?');
                $('#statusReason').val('');
                $('#statusModal').modal('show');
            });
            $('#confirmStatusChange').on('click', function() {
                if(!pendingStatus) {
                    return;
                }
                var reason = $('#statusReason').val().trim();
                if(!reason) {
                    $('#statusReason').focus();
                    return;
                }
                /*
                * DEMO ONLY.
                *
                * In production call your backend:
                *
                * POST /api/suppliers/{id}/status
                *
                * {
                *     status: "active/inactive",
                *     reason: "..."
                * }
                *
                * Backend must:
                * - enforce RBAC
                * - validate lifecycle rules
                * - update supplier
                * - create audit record
                */
                var row = $('#supplierTable tbody tr[data-id="' + pendingStatus.id + '"]');
                var statusCell = row.find('td').eq(2);
                if(pendingStatus.action === 'activate') {
                    statusCell.html('<span class="status-badge status-active">Active</span>');
                } else {
                    statusCell.html('<span class="status-badge status-inactive">Inactive</span>');
                }
                /*
                * Tell DataTables that the DOM changed.
                */
                table.row(row).invalidate('dom').draw(false);
                $('#statusModal').modal('hide');
                pendingStatus = null;
            });
            /* =====================================================
            EXPORT FILTERED SUPPLIERS
            ===================================================== */
            $('#exportSuppliers').on('click', function() {
                var data = table.rows({
                    search: 'applied'
                }).data();
                var rows = [
                    ['Supplier', 'Type', 'Status', 'Markets', 'Integration', 'API Health', 'Traffic 30d', 'Completes', 'Conversion', 'Quality', 'Default CPI', 'Margin', 'Supply Manager', 'Last Activity']
                ];
                data.each(function(row) {
                    var clean = [];
                    /*
                    * Do not export Actions column.
                    */
                    for(var i = 0; i < 14; i++) {
                        var value = $('<div>').html(row[i]).text().replace(/\s+/g, ' ').trim();
                        clean.push(value);
                    }
                    rows.push(clean);
                });
                var csv = rows.map(function(row) {
                    return row.map(function(value) {
                        return('"' + String(value).replace(/"/g, '""') + '"');
                    }).join(',');
                }).join('\n');
                var blob = new Blob(
                    [csv], {
                        type: 'text/csv;charset=utf-8;'
                    });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'hbg-supplier-directory.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>