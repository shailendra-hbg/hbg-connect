<!DOCTYPE html>
<html lang="en">
    <head>
        <?php 
            $base_url = "http://localhost/hbg-connect/";
            if (!isset($page_title)) {
                //Build the title from the file name, e.g. api/api-errors.php -> "API Errors", clients/index.php -> "Clients"
                $page_name = basename($_SERVER['PHP_SELF'], '.php');
                if ($page_name == 'index') {
                    $page_name = basename(dirname($_SERVER['PHP_SELF']));
                }
                $page_title = ucwords(str_replace('-', ' ', $page_name));
                $page_title = preg_replace('/\bApi\b/', 'API', $page_title);
            }
        ?>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>HBG Connect | <?php echo htmlspecialchars($page_title); ?></title>
        <link rel="stylesheet" href="<?php echo $base_url; ?>plugins/fontawesome-free/css/all.min.css" type="text/css">
        <!-- IonIcons -->
        <link rel="stylesheet" href="<?php echo $base_url; ?>plugins/overlayScrollbars/css/OverlayScrollbars.min.css">
        <link rel="stylesheet" href="<?php echo $base_url; ?>plugins/select2/css/select2.min.css">
        <link rel="stylesheet" href="<?php echo $base_url; ?>dist/css/adminlte.min.css?v=<?php echo time(); ?>" type="text/css">
        <!-- DataTables Bootstrap 4 -->
        <link rel="stylesheet" href="https://cdn.datatables.net/1.13.8/css/dataTables.bootstrap4.min.css">
        <link rel="stylesheet" href="<?php echo $base_url; ?>dist/css/custom.css?v=<?php echo time(); ?>" type="text/css"> 

        <!-- REQUIRED SCRIPTS -->
        <script src="<?php echo $base_url; ?>plugins/jquery/jquery.min.js"></script>
        <script src="<?php echo $base_url; ?>plugins/bootstrap/js/bootstrap.bundle.min.js"></script>
        <script src="<?php echo $base_url; ?>dist/js/adminlte.min.js"></script>
        <!-- DataTables Bootstrap 4 -->
        <script src="https://cdn.datatables.net/1.13.8/js/jquery.dataTables.min.js"></script>
        <script src="https://cdn.datatables.net/1.13.8/js/dataTables.bootstrap4.min.js"></script>

        <!-- AdminLTE for demo purposes -->
        <script src="<?php echo $base_url; ?>plugins/overlayScrollbars/js/jquery.overlayScrollbars.min.js"></script>
        <!-- ChartJS -->
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js"></script>
        <!-- DemoJS -->
        <script src="<?php echo $base_url; ?>plugins/select2/js/select2.min.js"></script>
        <!-- <script src="dist/js/demo.js"></script> -->
    </head>
    <body class="hold-transition sidebar-mini layout-fixed layout-navbar-fixed">
        <div class="wrapper">