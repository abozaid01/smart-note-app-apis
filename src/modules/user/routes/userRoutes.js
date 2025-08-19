const express = require("express");
const userController = require("../controllers/userController");
const { authenticateToken } = require("../middleware/userAuth");
const { validateUser } = require("../middleware/userValidation");
const { upload, handleUploadError } = require("../middleware/uploadMiddleware");

const router = express.Router();

/**
 * @route POST /api/users/register
 * @desc Register a new user
 * @access Public
 */
router.post("/register", validateUser("register"), userController.register);

/**
 * @route POST /api/users/login
 * @desc Login user
 * @access Public
 */
router.post("/login", validateUser("login"), userController.login);

/**
 * @route POST /api/users/logout
 * @desc Logout user (revoke token)
 * @access Private
 */
router.post("/logout", authenticateToken, userController.logout);

/**
 * @route POST /api/users/forgot-password
 * @desc Initiate password reset
 * @access Public
 */
router.post(
  "/forgot-password",
  validateUser("forgotPassword"),
  userController.forgotPassword
);

/**
 * @route POST /api/users/reset-password
 * @desc Reset password with OTP
 * @access Public
 */
router.post(
  "/reset-password",
  validateUser("resetPassword"),
  userController.resetPassword
);

/**
 * @route PATCH /api/users/upload-profile-pic
 * @desc Upload profile picture
 * @access Private
 */
router.patch(
  "/upload-profile-pic",
  authenticateToken,
  upload.single("profilePicture"),
  handleUploadError,
  userController.uploadProfilePicture
);

module.exports = router;
