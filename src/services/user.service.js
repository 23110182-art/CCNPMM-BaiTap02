const userModel = require("../models/user.model");

/**
 * Lấy profile user
 * @param {number} userId
 * @returns {Promise<object>}
 */
exports.getProfile = async (userId) => {
  try {
    const user = await userModel.findById(userId);

    if (!user) {
      const err = new Error("User không tồn tại");
      err.statusCode = 404;
      throw err;
    }

    return user;
  } catch (error) {
    console.error("[User getProfile]", error.message);
    throw error;
  }
};

/**
 * Cập nhật profile user
 * @param {number} userId
 * @param {object} data - { username, phone, avatarUrl, bio }
 * @returns {Promise<object>}
 */
exports.updateProfile = async (userId, { username, phone, avatarUrl, bio }) => {
  try {
    // Lấy profile hiện tại
    const currentProfile = await userModel.findById(userId);
    if (!currentProfile) {
      const err = new Error("User không tồn tại");
      err.statusCode = 404;
      throw err;
    }

    // Nếu username mới khác username cũ → kiểm tra trùng
    if (username && username !== currentProfile.username) {
      const usernameExists = await userModel.findByUsername(username);
      if (usernameExists) {
        const err = new Error("Username đã tồn tại trong hệ thống");
        err.statusCode = 409;
        throw err;
      }
    }

    // Cập nhật profile
    await userModel.updateProfile(userId, {
      username: username || currentProfile.username,
      phone,
      avatarUrl,
      bio,
    });

    // Lấy dữ liệu mới nhất
    const updatedProfile = await userModel.findById(userId);

    return updatedProfile;
  } catch (error) {
    console.error("[User updateProfile]", error.message);
    throw error;
  }
};
