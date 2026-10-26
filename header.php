<?php include("head.php") ?>
        
        <nav class="main-header navbar navbar-expand navbar-white navbar-light">
            <ul class="navbar-nav w-75">
                <li class="nav-item"> <a class="nav-link bg-white mr-3 menu-bar" data-widget="pushmenu" href="#" role="button"><i class="fas fa-bars"></i></a> </li>
            </ul>
            <ul class="navbar-nav align-center justify-content-end w-25 bg-white ml-3" style="padding: 2px;">
                <div class="d-flex align-center">
                    <li class="nav-item">
                        <div class="user-panel d-flex align-center">
                            <div class="info"><a href="#" class="d-block">Admin</a></div>
                            <div class="image"> <img src="<?php echo $base_url; ?>dist/img/user8-128x128.jpg" class="img-rounded" alt="User Image"> </div>
                        </div>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" data-toggle="dropdown" href="#"><i class="fas fa-ellipsis-v"></i></a>
                        <ul class="dropdown-menu payslip-card dropdown-menu-lg dropdown-menu-right"> 
                            <li class="user-header">
                                <div class="image"> <img src="<?php echo $base_url; ?>dist/img/user8-128x128.jpg" class="img-circle" alt="User Image" width="80px"> </div>
                                <p>Admin <small>System Administrator</small></p>
                            </li>
                            <li class="dropdown-divider"></li>
                            <li class="user-footer clearfix">
                                <div class="float-left">
                                    <a href="#" class="btn btn-primary"><i class="fa fa-user-circle"></i> Profile</a>
                                </div>
                                <div class="float-right">
                                    <a href="<?php echo $base_url; ?>index.php" class="btn btn-warning"><i class="fas fa-sign-in-alt"></i> Sign out</a>
                                </div>
                            </li>
                        </ul>
                    </li>
                </div>
            </ul>
        </nav>