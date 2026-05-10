const rateLimit = require("express-rate-limit");

// 15 phút rate limit cho auth endpoints
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Quá nhiều lần đăng ký, vui lòng thử lại sau 15 phút",
  },
  standardHeaders: false,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Quá nhiều lần đăng nhập, vui lòng thử lại sau 15 phút",
  },
  standardHeaders: false,
  legacyHeaders: false,
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: {
    success: false,
    message: "Quá nhiều lần gửi OTP, vui lòng thử lại sau 15 phút",
  },
  standardHeaders: false,
  legacyHeaders: false,
});

const forgotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: {
    success: false,
    message: "Quá nhiều yêu cầu, vui lòng thử lại sau 15 phút",
  },
  standardHeaders: false,
  legacyHeaders: false,
});

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Quá nhiều lần thử, vui lòng thử lại sau 15 phút",
  },
  standardHeaders: false,
  legacyHeaders: false,
});

module.exports = {
  registerLimiter,
  loginLimiter,
  otpLimiter,
  forgotLimiter,
  resetLimiter,
};
