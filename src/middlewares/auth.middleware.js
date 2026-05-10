const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    // Đọc token từ cookie (KHÔNG từ Authorization header)
    const token = req.cookies.accessToken;

    // Kiểm tra token tồn tại
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token không tồn tại, vui lòng đăng nhập",
      });
    }

    // Xác minh token
    try {
      const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      };
      next();
    } catch (jwtError) {
      return res.status(403).json({
        success: false,
        message: "Token không hợp lệ hoặc đã hết hạn",
      });
    }
  } catch (error) {
    console.error("[Auth middleware]", error.message);
    return res.status(500).json({
      success: false,
      message: "Lỗi server, vui lòng thử lại sau",
    });
  }
};
