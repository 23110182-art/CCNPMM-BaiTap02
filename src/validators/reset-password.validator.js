const { body } = require("express-validator");

module.exports = [
  body("email")
    .notEmpty()
    .withMessage("Email không được để trống")
    .isEmail()
    .withMessage("Email không hợp lệ")
    .normalizeEmail(),
  body("otp")
    .notEmpty()
    .withMessage("OTP không được để trống")
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP phải có đúng 6 ký tự")
    .isNumeric()
    .withMessage("OTP phải là chữ số"),
  body("newPassword")
    .notEmpty()
    .withMessage("Mật khẩu mới không được để trống")
    .isLength({ min: 8 })
    .withMessage("Mật khẩu phải có ít nhất 8 ký tự")
    .custom((value) => {
      const hasUpper = /[A-Z]/.test(value);
      const hasDigit = /[0-9]/.test(value);
      if (!hasUpper || !hasDigit) {
        throw new Error("Mật khẩu phải có chữ hoa và chữ số");
      }
      return true;
    }),
];
