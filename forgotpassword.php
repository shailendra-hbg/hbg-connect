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
						<div id="emailStep">
							<div class="logintxt text-center">
								<h2>We’ve Got You Covered!<span>We’ll email you a link to reset your password.</span></h2>
							</div>
							<form id="emailForm" autocomplete="off">
								<div class="row">
									<div class="col-md-12">
										<div class="form-group has-feedback">
											<input type="email" class="form-control" placeholder="Email ID" name="email" id="email" required>
											<span class="icon email"></span>
										</div>
									</div>
									<div class="col-md-12">
										<div class="submit_btn">
											<button type="button" class="btn btn-warning" id="sendOtpBtn">Send OTP</button>
										</div>
									</div>
									<div class="col-md-12 text-center pt-3">
										<div class="forget-primary">
											<label>
												<a href="index.php">
													<i class="fa fa-angle-left"></i>
													&nbsp;&nbsp;
													Back To Login
												</a>
											</label>
										</div>
									</div>
								</div>
							</form>
						</div>

						<div id="otpStep" style="display:none;">
							<div class="logintxt text-center">
								<h2>Verify Your Email<span>Enter the 6-digit OTP sent to your email.</span></h2>
							</div>
							<p class="step-text text-light">OTP sent to <strong id="emailDisplay"></strong></p>
							<form id="otpForm" autocomplete="off">
								<div class="otp-container">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
								</div>
								<input type="hidden" name="otp" id="otp">
								<div class="submit_btn">
									<button type="button" class="btn btn-warning" id="verifyOtpBtn">Verify OTP</button>
								</div>
								<div class="mt-3">
									<button type="button" class="btn btn-link text-light" id="changeEmailBtn">Change Email</button>
								</div>
							</form>
						</div>

						<div id="passwordStep" style="display:none;">
							<div class="logintxt text-center">
								<h2>Create New Password <span>Enter your new password below.</span></h2>
							</div>
							<form action="index.php" method="post" id="passwordForm" autocomplete="off">
								<div class="row">
									<!-- Keep email -->
									<div class="col-md-12 col-sm-12 col-xs-12">
										<input type="hidden" name="email" id="resetEmail">
									</div>
									<!-- Password -->
									<div class="col-md-12 col-sm-12 col-xs-12">
										<div class="form-group has-feedback">
											<input type="password" class="form-control" placeholder="New Password" name="password" id="password" minlength="8"required>
											<span class="icon pass"></span>
											<i class="toggle-password fa fa-fw fa-eye-slash"></i>
										</div>
									</div>
									<!-- Confirm Password -->
									<div class="col-md-12 col-sm-12 col-xs-12">
										<div class="form-group has-feedback">
											<input type="password" class="form-control" placeholder="Confirm Password" name="confirm_password" id="confirmPassword" minlength="8" required>
											<span class="icon pass"></span>
											<i class="toggle-password fa fa-fw fa-eye-slash"></i>
										</div>
									</div>
									<div id="passwordError" class="password-error text-warning">Passwords do not match.</div>
									<div class="col-md-12 col-sm-12 col-xs-12">
										<div class="submit_btn">
											<button type="submit" class="btn btn-warning" id="resetPasswordBtn">Reset Password</button>
										</div>
									</div>
									<div class="col-md-12 text-center pt-3">
										<div class="forget-primary">
											<label>
												<a href="index.php">
													<i class="fa fa-angle-left"></i>
													&nbsp;&nbsp;
													Back To Login
												</a>
											</label>
										</div>
									</div>
								</div>
							</form>
						</div>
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
		<script>
			$(document).ready(function () {
		
				$("#sendOtpBtn").click(function () {
					let email = $("#email").val().trim();
					if (email === "") {
						$("#email")[0].reportValidity();
						return;
					}

					/*
					* REAL PHP/AJAX OTP REQUEST GOES HERE
					*
					* Example:
					*
					* $.ajax({
					*     url: "send_otp.php",
					*     type: "POST",
					*     data: {
					*         email: email
					*     },
					*     success: function(response) {
					*
					*         // Check response
					*
					*         $("#emailStep").hide();
					*         $("#otpStep").show();
					*
					*         $("#emailDisplay").text(email);
					*
					*         $(".otp-input").first().focus();
					*     }
					* });
					*/

					// DEMO:
					// Show OTP screen immediately
					$("#emailStep").hide();
					$("#otpStep").show();
					$("#emailDisplay").text(email);
					$(".otp-input").first().focus();
				});

				$(".otp-input").on("input", function () {
					this.value = this.value.replace(/[^0-9]/g, "");
					if (this.value.length === 1) {
						$(this).next(".otp-input").focus();
					}
					updateOTP();
				});

				$(".otp-input").on("keydown", function (e) {
					if (
						e.key === "Backspace" &&
						this.value === ""
					) {
						$(this).prev(".otp-input").focus();
					}
				});

				$(".otp-input").on("paste", function (e) {
					e.preventDefault();
					let pastedData =
						(e.originalEvent.clipboardData ||
						window.clipboardData)
						.getData("text")
						.replace(/[^0-9]/g, "")
						.substring(0, 6);
					$(".otp-input").each(function (index) {
						$(this).val(
							pastedData[index] || ""
						);
					});
					updateOTP();
					$(".otp-input").last().focus();
				});

				function updateOTP() {
					let otp = "";
					$(".otp-input").each(function () {
						otp += $(this).val();
					});
					$("#otp").val(otp);
				}

				$("#verifyOtpBtn").click(function () {
					let otp = $("#otp").val();
					if (otp.length !== 6) {
						alert("Please enter the 6-digit OTP.");
						return;
					}

					/*
					* REAL OTP VERIFICATION GOES HERE
					*
					* Example:
					*
					* $.ajax({
					*     url: "verify_otp.php",
					*     type: "POST",
					*     data: {
					*         email: $("#email").val(),
					*         otp: otp
					*     },
					*     success: function(response) {
					*
					*         if (response.success) {
					*
					*             $("#otpStep").hide();
					*             $("#passwordStep").show();
					*
					*             $("#resetEmail").val(
					*                 $("#email").val()
					*             );
					*
					*             $("#password").focus();
					*         }
					*     }
					* });
					*/

					$("#otpStep").hide();
					$("#passwordStep").show();
					$("#resetEmail").val(
						$("#email").val()
					);
					$("#password").focus();
				});

				$("#changeEmailBtn").click(function () {
					$("#otpStep").hide();
					$("#emailStep").show();
					$(".otp-input").val("");
					$("#otp").val("");
					$("#email").focus();
				});

				$("#passwordForm").submit(function (e) {
					let password = $("#password").val();
					let confirmPassword = $("#confirmPassword").val();

					if (password !== confirmPassword) {
						e.preventDefault();
						$("#passwordError").show();
						$("#confirmPassword").focus();
						return false;
					}
					$("#passwordError").hide();
				});

				$("#confirmPassword").on("input", function () {
					let password = $("#password").val();
					let confirmPassword = $(this).val();
					if (
						confirmPassword !== "" &&
						password === confirmPassword
					) {
						$("#passwordError").hide();
					}
				});
			});
		</script>
    </body>

</html>