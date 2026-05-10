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
    .withMessage("Mã OTP không được để trống")
    .isLength({ min: 6, max: 6 })
    .withMessage("Mã OTP phải đúng 6 ký tự")
    .isNumeric()
    .withMessage("Mã OTP chỉ chứa chữ số"),
];
