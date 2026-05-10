const bcrypt = require("bcryptjs");
const userModel = require("../models/user.model");
const tokenService = require("./token.service");
const otpService = require("./otp.service");
const { sendOTPEmail } = require("../config/mailer");

/**
 * Đăng ký tài khoản
 * @param {object} data - { username, email, password }
 * @returns {Promise<{message: string}>}
 */
exports.register = async ({ username, email, password }) => {
  try {
    // Kiểm tra email đã tồn tại
    const emailExists = await userModel.findByEmail(email);
    if (emailExists) {
      const err = new Error("Email đã tồn tại trong hệ thống");
      err.statusCode = 409;
      throw err;
    }

    // Kiểm tra username đã tồn tại
    const usernameExists = await userModel.findByUsername(username);
    if (usernameExists) {
      const err = new Error("Username đã tồn tại trong hệ thống");
      err.statusCode = 409;
      throw err;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Tạo user với is_active = 0
    await userModel.create({
      username,
      email,
      passwordHash,
    });

    // Tạo OTP
    const otp = otpService.generateOTP();
    await otpService.saveOTP(email, otp, "register");

    // Gửi email OTP
    await sendOTPEmail(email, otp, "register");

    return { message: "OTP đã gửi đến email, vui lòng xác minh" };
  } catch (error) {
    console.error("[Auth register]", error.message);
    throw error;
  }
};

/**
 * Xác minh OTP kích hoạt tài khoản
 * @param {object} data - { email, otp }
 * @returns {Promise<{message: string}>}
 */
exports.verifyOTP = async ({ email, otp }) => {
  try {
    // Kiểm tra user tồn tại
    const user = await userModel.findByEmail(email);
    if (!user) {
      const err = new Error("Email không tồn tại trong hệ thống");
      err.statusCode = 404;
      throw err;
    }

    // Kiểm tra user chưa active
    if (user.is_active === 1) {
      const err = new Error("Tài khoản đã được kích hoạt");
      err.statusCode = 400;
      throw err;
    }

    // Xác minh OTP
    await otpService.verifyOTP(email, otp, "register");

    // Kích hoạt tài khoản
    await userModel.activate(email);

    return { message: "Tài khoản đã được kích hoạt thành công" };
  } catch (error) {
    console.error("[Auth verifyOTP]", error.message);
    throw error;
  }
};

/**
 * Đăng nhập
 * @param {object} data - { email, password }
 * @returns {Promise<{accessToken: string, refreshToken: string, user: object}>}
 */
exports.login = async ({ email, password }) => {
  try {
    // Tìm user theo email (cần password_hash)
    const user = await userModel.findByEmail(email);
    if (!user) {
      const err = new Error("Email hoặc mật khẩu không chính xác");
      err.statusCode = 401;
      throw err;
    }

    // Kiểm tra tài khoản đã kích hoạt
    if (user.is_active !== 1) {
      const err = new Error(
        "Tài khoản chưa được kích hoạt, vui lòng kiểm tra email",
      );
      err.statusCode = 403;
      throw err;
    }

    // Xác minh mật khẩu
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      const err = new Error("Email hoặc mật khẩu không chính xác");
      err.statusCode = 401;
      throw err;
    }

    // Tạo tokens
    const accessToken = tokenService.generateAccessToken(user);
    const refreshToken = tokenService.generateRefreshToken(user);

    // Lưu refresh token vào Redis
    await tokenService.saveRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  } catch (error) {
    console.error("[Auth login]", error.message);
    throw error;
  }
};

/**
 * Làm mới access token (refresh token rotation)
 * @param {object} data - { userId, refreshToken }
 * @returns {Promise<{accessToken: string, refreshToken: string}>}
 */
exports.refreshToken = async ({ userId, refreshToken }) => {
  try {
    // Xác minh refresh token
    const { valid, decoded } = await tokenService.verifyRefreshToken(
      userId,
      refreshToken,
    );

    if (!valid) {
      const err = new Error("Token không hợp lệ hoặc đã hết hạn");
      err.statusCode = 403;
      throw err;
    }

    // Revoke token cũ
    await tokenService.revokeRefreshToken(userId);

    // Lấy user để generate token mới
    const user = await userModel.findById(userId);
    if (!user) {
      const err = new Error("User không tồn tại");
      err.statusCode = 404;
      throw err;
    }

    // Generate token mới
    const newAccessToken = tokenService.generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    const newRefreshToken = tokenService.generateRefreshToken({ id: user.id });

    // Lưu token mới vào Redis
    await tokenService.saveRefreshToken(userId, newRefreshToken);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  } catch (error) {
    console.error("[Auth refreshToken]", error.message);
    throw error;
  }
};

/**
 * Đăng xuất
 * @param {object} data - { userId }
 * @returns {Promise<{message: string}>}
 */
exports.logout = async ({ userId }) => {
  try {
    // Revoke refresh token
    await tokenService.revokeRefreshToken(userId);
    return { message: "Đăng xuất thành công" };
  } catch (error) {
    console.error("[Auth logout]", error.message);
    throw error;
  }
};

/**
 * Yêu cầu đặt lại mật khẩu (gửi OTP reset)
 * @param {object} data - { email }
 * @returns {Promise<{message: string}>}
 */
exports.forgotPassword = async ({ email }) => {
  try {
    // Tìm user theo email
    const user = await userModel.findByEmail(email);

    // Nếu không tồn tại → KHÔNG throw (tránh email enumeration)
    if (!user) {
      return { message: "Nếu email tồn tại, OTP đặt lại mật khẩu đã được gửi" };
    }

    // Tạo OTP
    const otp = otpService.generateOTP();
    await otpService.saveOTP(email, otp, "reset");

    // Gửi email OTP
    await sendOTPEmail(email, otp, "reset");

    return { message: "Nếu email tồn tại, OTP đặt lại mật khẩu đã được gửi" };
  } catch (error) {
    console.error("[Auth forgotPassword]", error.message);
    throw error;
  }
};

/**
 * Đặt lại mật khẩu
 * @param {object} data - { email, otp, newPassword }
 * @returns {Promise<{message: string}>}
 */
exports.resetPassword = async ({ email, otp, newPassword }) => {
  try {
    // Xác minh OTP
    await otpService.verifyOTP(email, otp, "reset");

    // Hash mật khẩu mới
    const newHash = await bcrypt.hash(newPassword, 10);

    // Cập nhật mật khẩu
    await userModel.updatePassword(email, newHash);

    // Lấy userId để revoke tất cả session
    const user = await userModel.findByEmail(email);
    if (user) {
      await tokenService.revokeRefreshToken(user.id);
    }

    return { message: "Mật khẩu đã được cập nhật thành công" };
  } catch (error) {
    console.error("[Auth resetPassword]", error.message);
    throw error;
  }
};
