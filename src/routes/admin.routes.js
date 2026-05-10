const express = require("express");
const adminController = require("../controllers/admin.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const authorizeMiddleware = require("../middlewares/authorize.middleware");

const router = express.Router();

/**
 * GET /profile
 * Get admin profile
 */
router.get(
  "/profile",
  authMiddleware,
  authorizeMiddleware("admin"),
  adminController.getProfile,
);

module.exports = router;
