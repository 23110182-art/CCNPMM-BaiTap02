const express = require("express");
const authController = require("../controllers/auth.controller");
const {
  registerLimiter,
  loginLimiter,
  otpLimiter,
  forgotLimiter,
  resetLimiter,
} = require("../middlewares/rateLimiter.middleware");
const registerValidator = require("../validators/register.validator");
const loginValidator = require("../validators/login.validator");
const otpValidator = require("../validators/otp.validator");
const forgotPasswordValidator = require("../validators/forgot-password.validator");
const resetPasswordValidator = require("../validators/reset-password.validator");
const validate = require("../middlewares/validate.middleware");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

/**
 * POST /register
 * Register new user
 */
router.post(
  "/register",
  registerLimiter,
  registerValidator,
  validate,
  authController.register,
);

/**
 * POST /verify-otp
 * Verify OTP for account activation
 */
router.post(
  "/verify-otp",
  otpLimiter,
  otpValidator,
  validate,
  authController.verifyOTP,
);

/**
 * POST /login
 * Login with email and password
 */
router.post(
  "/login",
  loginLimiter,
  loginValidator,
  validate,
  authController.login,
);

/**
 * POST /refresh
 * Refresh access token
 */
router.post("/refresh", authMiddleware, authController.refresh);

/**
 * POST /logout
 * Logout user
 */
router.post("/logout", authMiddleware, authController.logout);

/**
 * POST /forgot-password
 * Request password reset OTP
 */
router.post(
  "/forgot-password",
  forgotLimiter,
  forgotPasswordValidator,
  validate,
  authController.forgotPassword,
);

/**
 * POST /reset-password
 * Reset password with OTP
 */
router.post(
  "/reset-password",
  resetLimiter,
  resetPasswordValidator,
  validate,
  authController.resetPassword,
);

module.exports = router;
