const userService = require("../services/user.service");

/**
 * Lấy profile user
 */
exports.getProfile = async (req, res) => {
  try {
    const { id: userId } = req.user;
    const profile = await userService.getProfile(userId);

    return res.status(200).json({
      success: true,
      message: "Lấy profile thành công",
      data: profile,
    });
  } catch (error) {
    console.error("[User getProfile]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

/**
 * Cập nhật profile user
 */
exports.editProfile = async (req, res) => {
  try {
    const { id: userId } = req.user;
    const updatedProfile = await userService.updateProfile(userId, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật profile thành công",
      data: updatedProfile,
    });
  } catch (error) {
    console.error("[User editProfile]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
