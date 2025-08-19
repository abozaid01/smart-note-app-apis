const authService = require("../services/authService");
const logger = require("../../shared/utils/logger");
const { HTTP_STATUS } = require("../../shared/utils/constants");

/**
 * User controller with authentication endpoints
 */
class UserController {
  /**
   * Register a new user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async register(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.register(email, password);

      res.status(HTTP_STATUS.CREATED).json({
        message: result.message,
        user: result.user,
      });
    } catch (error) {
      logger.error("Registration controller error:", error);

      if (error.message === "User already exists") {
        return res.status(HTTP_STATUS.CONFLICT).json({ error: error.message });
      }

      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Registration failed" });
    }
  }

  /**
   * Login user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      res.status(HTTP_STATUS.OK).json({
        message: result.message,
        token: result.token,
        user: result.user,
      });
    } catch (error) {
      logger.error("Login controller error:", error);

      if (error.message.includes("locked")) {
        return res.status(HTTP_STATUS.LOCKED).json({ error: error.message });
      }

      if (error.message === "Invalid credentials") {
        return res
          .status(HTTP_STATUS.UNAUTHORIZED)
          .json({ error: error.message });
      }

      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Login failed" });
    }
  }

  /**
   * Logout user by revoking token
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async logout(req, res) {
    try {
      const { token, user } = req;
      const result = await authService.logout(token, user._id);

      res.status(HTTP_STATUS.OK).json({ message: result.message });
    } catch (error) {
      logger.error("Logout controller error:", error);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Logout failed" });
    }
  }

  /**
   * Initiate password reset process
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);

      res.status(HTTP_STATUS.OK).json({ message: result.message });
    } catch (error) {
      logger.error("Forgot password controller error:", error);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Password reset request failed" });
    }
  }

  /**
   * Reset password with OTP
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async resetPassword(req, res) {
    try {
      const { email, otp, newPassword } = req.body;
      const result = await authService.resetPassword(email, otp, newPassword);

      res.status(HTTP_STATUS.OK).json({ message: result.message });
    } catch (error) {
      logger.error("Reset password controller error:", error);

      if (error.message === "Invalid or expired reset code") {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: error.message });
      }

      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Password reset failed" });
    }
  }

  /**
   * Upload profile picture
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async uploadProfilePicture(req, res) {
    try {
      if (!req.file) {
        return res
          .status(HTTP_STATUS.BAD_REQUEST)
          .json({ error: "No file uploaded" });
      }

      const result = await authService.uploadProfilePicture(
        req.user,
        req.file.path
      );

      res.status(HTTP_STATUS.OK).json({
        message: result.message,
        profilePicture: result.profilePicture,
      });
    } catch (error) {
      logger.error("Upload profile picture controller error:", error);
      res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Profile picture upload failed" });
    }
  }
}

module.exports = new UserController();
