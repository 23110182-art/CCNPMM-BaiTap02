const authService = require("../services/auth.service");

const COOKIE_OPTIONS_ACCESS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 15 * 60 * 1000,
};

const COOKIE_OPTIONS_REFRESH = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

/**
 * Đăng ký tài khoản
 */
exports.register = async (req, res) => {
  try {
    const result = await authService.register(req.body);
    return res.status(201).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("[Auth register]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Xác minh OTP kích hoạt tài khoản
 */
exports.verifyOTP = async (req, res) => {
  try {
    const result = await authService.verifyOTP(req.body);
    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("[Auth verifyOTP]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Đăng nhập
 */
exports.login = async (req, res) => {
  try {
    const result = await authService.login(req.body);

    // Set cookies
    res.cookie("accessToken", result.accessToken, COOKIE_OPTIONS_ACCESS);
    res.cookie("refreshToken", result.refreshToken, COOKIE_OPTIONS_REFRESH);

    // Trả response KHÔNG chứa token trong body
    return res.status(200).json({
      success: true,
      message: "Đăng nhập thành công",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    console.error("[Auth login]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Làm mới access token
 */
exports.refresh = async (req, res) => {
  try {
    const { id: userId } = req.user;
    const refreshToken = req.cookies.refreshToken;

    const result = await authService.refreshToken({
      userId,
      refreshToken,
    });

    // Set cookies mới
    res.cookie("accessToken", result.accessToken, COOKIE_OPTIONS_ACCESS);
    res.cookie("refreshToken", result.refreshToken, COOKIE_OPTIONS_REFRESH);

    // Trả response KHÔNG chứa token trong body
    return res.status(200).json({
      success: true,
      message: "Token đã được làm mới",
    });
  } catch (error) {
    console.error("[Auth refresh]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Đăng xuất
 */
exports.logout = async (req, res) => {
  try {
    const { id: userId } = req.user;

    await authService.logout({ userId });

    // Clear cookies
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.status(200).json({
      success: true,
      message: "Đăng xuất thành công",
    });
  } catch (error) {
    console.error("[Auth logout]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Yêu cầu đặt lại mật khẩu
 */
exports.forgotPassword = async (req, res) => {
  try {
    const result = await authService.forgotPassword(req.body);
    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("[Auth forgotPassword]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Đặt lại mật khẩu
 */
exports.resetPassword = async (req, res) => {
  try {
    const result = await authService.resetPassword(req.body);
    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    console.error("[Auth resetPassword]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
