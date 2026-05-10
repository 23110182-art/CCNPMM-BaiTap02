/**
 * Phân quyền dựa trên role
 * @param {string} requiredRole - Role bắt buộc
 * @returns {function} Middleware function
 */
module.exports = (requiredRole) => {
  return (req, res, next) => {
    try {
      // Kiểm tra req.user tồn tại
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Token không tồn tại, vui lòng đăng nhập",
        });
      }

      // Kiểm tra role
      if (req.user.role !== requiredRole) {
        return res.status(403).json({
          success: false,
          message: "Bạn không có quyền truy cập tài nguyên này",
        });
      }

      next();
    } catch (error) {
      console.error("[Authorize middleware]", error.message);
      return res.status(500).json({
        success: false,
        message: "Lỗi server, vui lòng thử lại sau",
      });
    }
  };
};
