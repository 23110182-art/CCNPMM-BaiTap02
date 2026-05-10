const userService = require("../services/user.service");

/**
 * Lấy profile admin
 * (Hiện tại trả cùng data như user, sau này có thể mở rộng)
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
    console.error("[Admin getProfile]", error.message);
    const statusCode = error.statusCode || 500;
    const message = error.message || "Lỗi server, vui lòng thử lại sau";
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
