<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>HBG Connect | Signup</title>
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
						<span class="text-white mr-2 discription">Already have an account?</span>
						<a href="index.php" class="btn btn-outline-light btn-sm">Log in</a>
					</div>
				</div>
			</div>
		</div>
        <div class="login_box">
			<div class="login_otr w-100 text-center">
				<div class="login_left">
					<div class="login_left_inr">
						<div class="logintxt text-center">
							<h2>Create an account</h2>
						</div>
						<form action="index.php" method="post" autocomplete="off" id="signupForm">
							<div id="signupStep">
								<div class="row">
									<div class="col-md-12">
										<div class="form-group has-feedback">
											<input type="text" class="form-control" placeholder="Full name" name="full_name" required>
											<span class="icon user"></span>
										</div>
									</div>
									<div class="col-md-12">
										<div class="form-group has-feedback">
											<input type="email" class="form-control" placeholder="Sign up with email" name="email" id="email" required>
											<span class="icon email"></span>
										</div>
									</div>
									<div class="col-md-12">
										<div class="submit_btn">
											<button type="button" class="btn btn-warning" id="verifyEmailBtn">
												Verify Email
											</button>
										</div>
									</div>
								</div>
							</div>

							<!-- OTP Step -->
							<div id="otpStep" style="display:none;">
								<div class="mb-3">
									<h5 class="text-white">Enter verification code</h5>
									<p class="text-light">Enter the 6-digit OTP sent to your email.</p>
								</div>
								<div class="otp-container">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
									<input type="text" class="otp-input" maxlength="1" inputmode="numeric">
								</div>
								<!-- Combined OTP value submitted to PHP -->
								<input type="hidden" name="otp" id="otp">
								<div class="submit_btn mt-4">
									<button type="button" class="btn btn-warning" id="verifyOtpBtn">Verify OTP</button>
								</div>
								<div class="mt-3">
									<button type="button" class="btn btn-link" style="color:rgba(255, 255, 255, .7)" id="changeEmailBtn">Change email</button>
								</div>
							</div>

							<!-- Password Step -->
							<div id="passwordStep" style="display:none;">
								<div class="row">
									<div class="col-md-12 col-sm-12 col-xs-12 mb-3">
										<h5 class="text-white">Create your password</h5>
										<p class="text-light">Set a password for your HBG Connect account.</p>
									</div>
									<div class="col-md-12 col-sm-12 col-xs-12">
										<div class="form-group has-feedback">
											<input type="password" class="form-control" placeholder="Password" name="password" id="password" minlength="8" required>
											<span class="icon pass"></span>
											<i class="toggle-password fa fa-fw fa-eye-slash"></i>
										</div>
									</div>
									<div class="col-md-12 col-sm-12 col-xs-12">
										<div class="form-group has-feedback">
											<input type="password" class="form-control" placeholder="Confirm password" name="confirm_password" id="confirm_password" minlength="8" required>
											<span class="icon pass"></span>
											<i class="toggle-password fa fa-fw fa-eye-slash"></i>
										</div>
									</div>
									<div class="col-md-12 col-sm-12 col-xs-12">
										<div id="passwordError" class="text-warning" style="display:none;">
											Passwords do not match.
										</div>
									</div>
									<div class="col-md-12 col-sm-12 col-xs-12">
										<div class="submit_btn">
											<button type="submit" class="btn btn-warning"id="createAccountBtn">
												Create Account
											</button>
										</div>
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
		<script>
			$(document).ready(function () {
				// STEP 1 → STEP 2
				$('#verifyEmailBtn').on('click', function () {
					let email = $('#email').val();
					if (!email) {
						$('#email')[0].reportValidity();
						return;
					}
					/*
					* Send OTP here using AJAX.
					*
					* Example:
					*
					* $.post('send_otp.php', {
					*     email: email
					* }, function(response) {
					*     $('#signupStep').hide();
					*     $('#otpStep').show();
					*     $('.otp-input').first().focus();
					* });
					*/
					// For testing, show OTP step immediately
					$('#signupStep').hide();
					$('#otpStep').show();
					$('.otp-input').first().focus();
				});

				// OTP INPUT
				$('.otp-input').on('input', function () {
					this.value = this.value.replace(/[^0-9]/g, '');
					if (this.value.length === 1) {
						$(this).next('.otp-input').focus();
					}
					updateOTP();
				});

				// BACKSPACE
				$('.otp-input').on('keydown', function (e) {
					if (e.key === 'Backspace' && this.value === '') {
						$(this).prev('.otp-input').focus();
					}
				});

				// PASTE OTP
				$('.otp-input').on('paste', function (e) {
					e.preventDefault();
					let pastedData =
						(e.originalEvent.clipboardData || window.clipboardData)
						.getData('text')
						.replace(/[^0-9]/g, '')
						.substring(0, 6);
					$('.otp-input').each(function (index) {
						$(this).val(pastedData[index] || '');
					});
					updateOTP();
					$('.otp-input').last().focus();
				});

				// UPDATE HIDDEN OTP
				function updateOTP() {
					let otp = '';
					$('.otp-input').each(function () {
						otp += $(this).val();
					});
					$('#otp').val(otp);
				}

				// STEP 2 → STEP 3
				$('#verifyOtpBtn').on('click', function () {
					let otp = $('#otp').val();
					if (otp.length !== 6) {
						alert('Please enter the 6-digit OTP.');
						return;
					}
					/*
					* IMPORTANT:
					* Verify the OTP with PHP here.
					*
					* Example:
					*
					* $.post('verify_otp.php', {
					*     email: $('#email').val(),
					*     otp: otp
					* }, function(response) {
					*
					*     if (response.success) {
					*         $('#otpStep').hide();
					*         $('#passwordStep').show();
					*         $('#password').focus();
					*     }
					*
					* });
					*/
					// For testing, show password step immediately
					$('#otpStep').hide();
					$('#passwordStep').show();
					$('#password').focus();
				});

				// PASSWORD VALIDATION
				$('#signupForm').on('submit', function (e) {
					let password = $('#password').val();
					let confirmPassword = $('#confirm_password').val();
					if (password !== confirmPassword) {
						e.preventDefault();
						$('#passwordError').show();
						$('#confirm_password').focus();
						return false;
					}
					$('#passwordError').hide();
				});

				// CHANGE EMAIL
				$('#changeEmailBtn').on('click', function () {
					$('#otpStep').hide();
					$('#passwordStep').hide();
					$('#signupStep').show();
					$('.otp-input').val('');
					$('#otp').val('');
					$('#password').val('');
					$('#confirm_password').val('');
					$('#email').focus();
				});
			});
		</script>
    </body>
</html>