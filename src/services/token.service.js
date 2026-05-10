const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const redisClient = require("../config/redis");

/**
 * Tạo access token
 * @param {object} user - { id, email, role }
 * @returns {string}
 */
exports.generateAccessToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m",
  });
};

/**
 * Tạo refresh token
 * @param {object} user - { id }
 * @returns {string}
 */
exports.generateRefreshToken = (user) => {
  const payload = {
    id: user.id,
  };

  return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d",
  });
};

/**
 * Lưu refresh token vào Redis (hash SHA256)
 * @param {number} userId
 * @param {string} refreshToken
 */
exports.saveRefreshToken = async (userId, refreshToken) => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // TTL 7 ngày = 7 * 24 * 60 * 60 = 604800 giây
    const TTL_SECONDS = 7 * 24 * 60 * 60;

    try {
      await redisClient.setEx(`refresh:${userId}`, TTL_SECONDS, hashedToken);
    } catch (redisError) {
      console.error("[Redis saveRefreshToken error]", redisError.message);
      // Không throw — Redis failure không nên crash request
    }
  } catch (error) {
    console.error("[Token saveRefreshToken]", error.message);
    throw error;
  }
};

/**
 * Xác minh refresh token
 * @param {number} userId
 * @param {string} refreshToken
 * @returns {Promise<{valid: boolean, decoded: object|null}>}
 */
exports.verifyRefreshToken = async (userId, refreshToken) => {
  try {
    // Lấy hash từ Redis
    let storedHash = null;
    try {
      storedHash = await redisClient.get(`refresh:${userId}`);
    } catch (redisError) {
      console.error("[Redis verifyRefreshToken error]", redisError.message);
      return { valid: false, decoded: null };
    }

    if (!storedHash) {
      return { valid: false, decoded: null };
    }

    // So sánh hash
    const currentHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    if (storedHash !== currentHash) {
      return { valid: false, decoded: null };
    }

    // Verify JWT signature
    try {
      const decoded = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
      );
      return { valid: true, decoded };
    } catch (jwtError) {
      console.error("[JWT verify error]", jwtError.message);
      return { valid: false, decoded: null };
    }
  } catch (error) {
    console.error("[Token verifyRefreshToken]", error.message);
    return { valid: false, decoded: null };
  }
};

/**
 * Revoke refresh token (xóa từ Redis)
 * @param {number} userId
 */
exports.revokeRefreshToken = async (userId) => {
  try {
    try {
      await redisClient.del(`refresh:${userId}`);
    } catch (redisError) {
      console.error("[Redis revokeRefreshToken error]", redisError.message);
      // Không throw — Redis failure không nên crash request
    }
  } catch (error) {
    console.error("[Token revokeRefreshToken]", error.message);
    throw error;
  }
};
