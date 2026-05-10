const crypto = require("crypto");
const redisClient = require("../config/redis");

const MAX_OTP_ATTEMPTS = 5;
const OTP_TTL_SECONDS = 300; // 5 phút

/**
 * Tạo OTP 6 ký tự ngẫu nhiên
 * @returns {string}
 */
exports.generateOTP = () => {
  const otp = crypto.randomInt(100000, 999999);
  return String(otp);
};

/**
 * Lưu OTP vào Redis (hash SHA256)
 * @param {string} email
 * @param {string} otp
 * @param {string} type - 'register' hoặc 'reset'
 */
exports.saveOTP = async (email, otp, type) => {
  try {
    const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex");

    const key = `otp:${type}:${email}`;

    try {
      await redisClient.setEx(key, OTP_TTL_SECONDS, hashedOTP);
    } catch (redisError) {
      console.error("[Redis saveOTP error]", redisError.message);
      // Không throw — Redis failure không nên crash request
    }
  } catch (error) {
    console.error("[OTP saveOTP]", error.message);
    throw error;
  }
};

/**
 * Xác minh OTP
 * @param {string} email
 * @param {string} otp
 * @param {string} type - 'register' hoặc 'reset'
 * @returns {Promise<boolean>}
 */
exports.verifyOTP = async (email, otp, type) => {
  try {
    let attempts = 0;

    // Kiểm tra số lần nhập sai
    try {
      const attemptsStr = await redisClient.get(`otp:attempts:${email}`);
      attempts = attemptsStr ? parseInt(attemptsStr, 10) : 0;
    } catch (redisError) {
      console.error(
        "[Redis verifyOTP attempts check error]",
        redisError.message,
      );
      attempts = 0;
    }

    if (attempts >= MAX_OTP_ATTEMPTS) {
      const err = new Error(
        "Bạn đã nhập sai OTP quá nhiều lần, vui lòng thử lại sau 15 phút",
      );
      err.statusCode = 429;
      throw err;
    }

    // Lấy hash từ Redis
    let storedHash = null;
    try {
      storedHash = await redisClient.get(`otp:${type}:${email}`);
    } catch (redisError) {
      console.error("[Redis verifyOTP get error]", redisError.message);
      storedHash = null;
    }

    if (!storedHash) {
      const err = new Error("OTP hết hạn hoặc không hợp lệ");
      err.statusCode = 400;
      throw err;
    }

    // So sánh hash
    const currentHash = crypto.createHash("sha256").update(otp).digest("hex");

    if (storedHash !== currentHash) {
      // Tăng attempts counter
      try {
        const newAttempts = attempts + 1;
        await redisClient.setEx(
          `otp:attempts:${email}`,
          15 * 60,
          String(newAttempts),
        ); // 15 phút TTL
      } catch (redisError) {
        console.error(
          "[Redis verifyOTP increment attempts error]",
          redisError.message,
        );
      }

      const err = new Error("Mã OTP không chính xác");
      err.statusCode = 400;
      throw err;
    }

    // OTP chính xác — xóa OTP key và attempts key
    try {
      await redisClient.del(`otp:${type}:${email}`);
      await redisClient.del(`otp:attempts:${email}`);
    } catch (redisError) {
      console.error("[Redis verifyOTP cleanup error]", redisError.message);
      // Không throw — cleanup failure không nên crash
    }

    return true;
  } catch (error) {
    console.error("[OTP verifyOTP]", error.message);
    throw error;
  }
};

/**
 * Reset attempts counter
 * @param {string} email
 */
exports.resetAttempts = async (email) => {
  try {
    try {
      await redisClient.del(`otp:attempts:${email}`);
    } catch (redisError) {
      console.error("[Redis resetAttempts error]", redisError.message);
      // Không throw
    }
  } catch (error) {
    console.error("[OTP resetAttempts]", error.message);
    throw error;
  }
};
