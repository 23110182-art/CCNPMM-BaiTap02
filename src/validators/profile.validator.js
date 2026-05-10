const { body } = require("express-validator");

module.exports = [
  body("username")
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("Username phải từ 3 đến 30 ký tự")
    .isAlphanumeric()
    .withMessage("Username chỉ chứa chữ và số"),

  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Số điện thoại không hợp lệ"),

  body("bio")
    .optional()
    .isLength({ max: 200 })
    .withMessage("Bio không được vượt quá 200 ký tự"),

  body("avatarUrl").optional().isURL().withMessage("Avatar URL không hợp lệ"),
];
