<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>HBG Connect | Login</title>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Source+Sans+Pro:300,400,400i,700&display=fallback">
        <link rel="stylesheet" href="plugins/fontawesome-free/css/all.min.css">
        <link rel="stylesheet" href="dist/css/adminlte.min.css"> 
        <link rel="stylesheet" href="dist/css/custom.css" type="text/css"> 
    </head>
    <body class="hold-transition login position-relative">
		<div class="fx" aria-hidden="true">
			<div class="grid"></div>
		</div>
		<div class="header_login">
			<div class="container">
				<div class="header_login_inr d-flex justify-content-between align-items-center">
					<div class="logo">
						<a href="#.">
							<img src="./dist/img/logo.png" alt="HBG Connect" width="200">
						</a>
					</div>
					<div class="header_login_right">
						<span class="text-white mr-2 discription">Don’t have an account?</span>
						<a href="signup.php" class="btn btn-outline-light btn-sm">Sign up</a>
					</div>
				</div>
			</div>
		</div>
        <div class="login_box">
			<div class="login_otr w-100 text-center">
				<div class="login_left">
					<div class="login_left_inr">
						<div class="logintxt text-center">
							<h2>Log in</h2>
						</div>
						<form action="dashboard.php" method="post" autocomplete="off">
							<div class="row">
								<div class="col-md-12 col-sm-12 col-xs-12">
									<div class="form-group has-feedback">
										<input type="email" class="form-control" placeholder="Login ID" name="email" required="">
										<span class="icon user"></span>
									</div>
								</div>
								<div class="col-md-12 col-sm-12 col-xs-12">
									<div class="form-group has-feedback">
										<input type="password" class="form-control" placeholder="Password" name="password" required="">
										<span class="icon pass"></span>
										<i class="toggle-password fa fa-fw fa-eye-slash"></i>
									</div>
								</div>
								<div class="col align-self-end text-right">
									<div class="forget-primary">
										<label><a href="forgotpassword.php">Forgot Password?</a></label>
									</div>
								</div>
								<div class="col-md-12 col-sm-12 col-xs-12">
									<div class="submit_btn">
										<input type="submit" class="btn btn-warning" value="Login">
									</div>
								</div>
							</div>
						</form>
					</div>
				</div>
			</div>
		</div>

        <script src="plugins/jquery/jquery.min.js"></script>
		
		
		<script>
			$(".toggle-password").click(function() {
				$(this).toggleClass("fa-eye fa-eye-slash");
				input = $(this).parent().find("input");
				if (input.attr("type") == "password") {
					input.attr("type", "text");
				} else {
					input.attr("type", "password");
				}
			});
		</script>
		
    </body>
</html>