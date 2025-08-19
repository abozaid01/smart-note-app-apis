const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const jwtConfig = require("../../shared/config/jwt");
const emailService = require("./emailService");
const logger = require("../../shared/utils/logger");
const { HTTP_STATUS } = require("../../shared/utils/constants");

/**
 * Authentication service with business logic
 */
class AuthService {
  /**
   * Register a new user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Registration result
   */
  async register(email, password) {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new Error("User already exists");
      }

      // Create new user
      const user = new User({ email, password });
      await user.save();

      // Generate token
      const token = jwtConfig.sign({ userId: user._id, email: user.email });

      return {
        success: true,
        message: "User registered successfully",
        user: user.toJSON(),
        token,
      };
    } catch (error) {
      logger.error("Registration service error:", error);
      throw error;
    }
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Login result
   */
  async login(email, password) {
    try {
      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        throw new Error("Invalid credentials");
      }

      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        throw new Error("Invalid credentials");
      }

      // Generate token
      const token = jwtConfig.sign({ userId: user._id, email: user.email });

      return {
        success: true,
        message: "Login successful",
        token,
        user: user.toJSON(),
      };
    } catch (error) {
      logger.error("Login service error:", error);
      throw error;
    }
  }

  /**
   * Logout user by revoking token
   * @param {string} token - JWT token to revoke
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Logout result
   */
  async logout(token, userId) {
    try {
      // Decode token to get expiration
      const decoded = jwtConfig.verify(token);
      const expiresAt = new Date(decoded.exp * 1000);

      // Add token to revoked tokens
      await RevokedToken.create({
        token,
        userId,
        expiresAt,
      });

      return {
        success: true,
        message: "Logout successful",
      };
    } catch (error) {
      logger.error("Logout service error:", error);
      throw error;
    }
  }

  /**
   * Initiate password reset process
   * @param {string} email - User email
   * @returns {Promise<Object>} Password reset result
   */
  async forgotPassword(email) {
    try {
      const user = await User.findOne({ email });
      if (!user) {
        // Don't reveal if email exists for security
        return {
          success: true,
          message: "If the email exists, a reset code has been sent",
        };
      }

      // Generate OTP
      const otp = user.generatePasswordResetOTP();
      await user.save();

      // Send email
      await emailService.sendPasswordResetEmail(email, otp);

      return {
        success: true,
        message: "If the email exists, a reset code has been sent",
      };
    } catch (error) {
      logger.error("Forgot password service error:", error);
      throw error;
    }
  }

  /**
   * Reset password with OTP
   * @param {string} email - User email
   * @param {string} otp - One-time password
   * @param {string} newPassword - New password
   * @returns {Promise<Object>} Reset password result
   */
  async resetPassword(email, otp, newPassword) {
    try {
      const user = await User.findOne({ email });
      if (!user || !user.verifyPasswordResetOTP(otp)) {
        throw new Error("Invalid or expired reset code");
      }

      // Update password
      user.password = newPassword;
      user.resetPasswordOTP = undefined;
      await user.save();

      return {
        success: true,
        message: "Password reset successful",
      };
    } catch (error) {
      logger.error("Reset password service error:", error);
      throw error;
    }
  }

  /**
   * Check if token is revoked
   * @param {string} token - JWT token to check
   * @returns {Promise<boolean>} Token revocation status
   */
  async isTokenRevoked(token) {
    try {
      const revokedToken = await RevokedToken.findOne({ token });
      return !!revokedToken;
    } catch (error) {
      logger.error("Token revocation check error:", error);
      return false;
    }
  }

  /**
   * Upload profile picture
   * @param {Object} user - User object
   * @param {string} filePath - File path
   * @returns {Promise<Object>} Upload result
   */
  async uploadProfilePicture(user, filePath) {
    try {
      user.profilePicture = filePath;
      await user.save();

      return {
        success: true,
        message: "Profile picture uploaded successfully",
        profilePicture: filePath,
      };
    } catch (error) {
      logger.error("Profile picture upload service error:", error);
      throw error;
    }
  }
}

module.exports = new AuthService();
