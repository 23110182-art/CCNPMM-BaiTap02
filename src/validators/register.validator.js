const { body } = require("express-validator");

module.exports = [
  body("username")
    .notEmpty()
    .withMessage("Username không được để trống")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Username phải từ 3 đến 30 ký tự")
    .isAlphanumeric()
    .withMessage("Username chỉ chứa chữ và số"),

  body("email")
    .notEmpty()
    .withMessage("Email không được để trống")
    .isEmail()
    .withMessage("Email không hợp lệ")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Mật khẩu không được để trống")
    .isLength({ min: 8 })
    .withMessage("Mật khẩu phải tối thiểu 8 ký tự")
    .custom((value) => {
      const hasUpperCase = /[A-Z]/.test(value);
      const hasNumber = /[0-9]/.test(value);
      if (!hasUpperCase || !hasNumber) {
        throw new Error("Mật khẩu phải chứa chữ hoa và số");
      }
      return true;
    }),
];
