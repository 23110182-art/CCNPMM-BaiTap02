const express = require("express");
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const authorizeMiddleware = require("../middlewares/authorize.middleware");
const profileValidator = require("../validators/profile.validator");
const validate = require("../middlewares/validate.middleware");

const router = express.Router();

/**
 * GET /profile
 * Get user profile
 */
router.get(
  "/profile",
  authMiddleware,
  authorizeMiddleware("user"),
  userController.getProfile,
);

/**
 * PUT /profile
 * Update user profile
 */
router.put(
  "/profile",
  authMiddleware,
  authorizeMiddleware("user"),
  profileValidator,
  validate,
  userController.editProfile,
);

module.exports = router;
