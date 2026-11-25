        <aside class="main-sidebar sidebar-dark-primary elevation-4">
            <a href="<?php echo $base_url; ?>dashboard.php" class="brand-link text-center"> 
                <img src="<?php echo $base_url; ?>dist/img/logo.png" alt="HBG Logo" width="140px" class="without_collapse_logo"> 
                <img src="<?php echo $base_url; ?>dist/img/HBG-Logo_withTM.png" alt="HBG Logo" width="40px" class="collapse_logo"> 
            </a>
            <div class="sidebar">
                <nav class="mt-2">
                    <ul class="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu" data-accordion="false">
                        <li class="nav-item">
                            <a href="<?php echo $base_url; ?>dashboard.php" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/home.svg" height="16" alt="">
                                <p>Dashboard</p>
                            </a>
                        </li>
                        <li class="nav-item">
                            <a href="#." class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/engage.svg" alt="">
                                <p>Clients <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>clients/index.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Client List</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>clients/client-add.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Add Client</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>clients/client-details.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Client Details</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>clients/client-credentials.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Credentials</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>clients/client-api-usage.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Usage</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>clients/client-activity.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Client Activity</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/people.svg" alt="">
                                <p>Suppliers <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>suppliers/suppliers.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier List</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>suppliers/supplier-add.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Add Supplier</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>suppliers/supplier-details.php?id=2001" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier Details</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>suppliers/supplier-api-configuration.php?id=2001" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Configuration</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>suppliers/supplier-feasibility.php?id=2001" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Feasibility</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>suppliers/supplier-performance.php?id=2001" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Performance</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>suppliers/supplier-activity.php?id=2001" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier Activity</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/request.svg" alt="">
                                <p>Projects <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>projects/project-list.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Projects List</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>projects/create-project.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Create Project</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>projects/project-details.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Project Details</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>projects/project-configuration.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Project Configuration</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>projects/survey-setup.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Survey Setup</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>projects/supplier-allocation.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier Allocation</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>projects/project-reports.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Project Reports</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/todo.svg" height="16" alt="">
                                <p>Surveys <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/survey-list.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Survey List</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/create-survey.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Create Survey</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/survey-details.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Survey Details</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/survey-configuration.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Survey Configuration</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/targeting-qualifications.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Targeting & Qualifications</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/quota-management.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Quota Management</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/supplier-eligibility.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier Eligibility</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/survey-performance.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Survey Performance</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>surveys/survey-activity.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Survey Activity</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/workflow.svg" height="16" alt="">
                                <p>API Integrations <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/integration-list.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Integration List</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/add-integration.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Add Integration</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/integration-health.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Integration Health</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/api-activity.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Activity</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/api-errors.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Errors</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/api-latency.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Latency</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/webhooks-postbacks.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Webhooks & Postbacks</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/authentication.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Authentication</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>api/mapping.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Mapping</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/routing.svg" alt="">
                                <p>Rouing & Allocation <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>routing/routing-rules.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Routing Rules</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>routing/allocation-rules.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Allocation Rules</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>routing/supplier-allocation.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier Allocation</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>routing/traffic-distribution.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Traffic Distribution</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>routing/routing-history.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Routing History</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#." class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/salary.svg" alt="" style="width:19px;">
                                <p>Quality & Fraud <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>quality/quality-dashboard.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Quality Dashboard</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>quality/fraud-dashboard.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Fraud Dashboard</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>quality/respondent-quality.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Respondent Quality</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>quality/duplicate-detection.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Duplicate Detection</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>quality/speeding-detection.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Speeding Detection</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>quality/suspicious-activity.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Suspicious Activity</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>quality/blocklist.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Blocklist</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#." class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/attendance.svg" alt="">
                                <p>Finance <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>finance/finance-dashboard.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Finance Dashboard</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>finance/transactions.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Transactions</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>finance/supplier-payments.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier Payments</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>finance/client-billing.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Client Billing</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>finance/invoices.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Invoices</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>finance/reconciliation.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Reconciliation</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/claim.svg" alt="">
                                <p>Reports <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>reports/project-reports.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Project Reports</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>reports/client-reports.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Client Reports</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>reports/supplier-reports.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Supplier Reports</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>reports/api-reports.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Reports</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>reports/finance-reports.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Finance Reports</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>reports/export-center.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Export Center</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/engage.svg" alt="">
                                <p>Alerts & Exceptions <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>alerts/critical-alerts.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Critical Alerts</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>alerts/api-exceptions.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Exceptions</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>alerts/integration-failures.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Integration Failures</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>alerts/allocation-exceptions.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Allocation Exceptions</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>alerts/alert-history.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Alert History</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="#" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/attendance.svg" alt="">
                                <p>Administrations <i class="fas fa-angle-left right "></i></p>
                            </a>
                            <ul class="nav nav-treeview">
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>administration/users.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Users</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>administration/roles-permissions.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Roles & Permissions</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>administration/organizations.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Organizations</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>administration/api-settings.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>API Settings</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>administration/system-settings.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>System Settings</p>
                                    </a>
                                </li>
                                <li class="nav-item">
                                    <a href="<?php echo $base_url; ?>administration/audit-logs.php" class="nav-link">
                                        <i class="fas fa-angle-right"></i>
                                        <p>Audit Logs</p>
                                    </a>
                                </li>
                            </ul>
                        </li>
                        <li class="nav-item">
                            <a href="<?php echo $base_url; ?>help/help-support.php" class="nav-link">
                                <img class="nav-icon" src="<?php echo $base_url; ?>dist/img/question.png" alt=""> 
                                <p>Help & Support</p>
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>
        </aside>