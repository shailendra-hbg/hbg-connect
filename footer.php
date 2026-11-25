            <footer class="main-footer text-center">
                <p class="m-0">Copyright &copy; <?php echo date("Y"); ?> <a target="_blank" href="https://hbgknowledge.com/"> HBG Connect </a>. All rights reserved. </p>
            </footer>
        </div>

        <script>
            $(function () {
                //Initialize Select2 Elements
                $('.select2').select2()

                //Highlight the current page in the sidebar and open its menu
                var currentPath = window.location.pathname;
                $('.nav-sidebar a.nav-link:not([href^="#"])').each(function () {
                    if (this.pathname === currentPath) {
                        $(this).addClass('active');
                        $(this).parents('.nav-treeview').each(function () {
                            $(this).closest('.nav-item').addClass('menu-open').children('.nav-link').addClass('active');
                        });
                        return false;
                    }
                });
            })
        </script>
    </body>
</html>