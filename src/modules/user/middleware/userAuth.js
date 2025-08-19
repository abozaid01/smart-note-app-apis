const jwtConfig = require("../../shared/config/jwt");
const User = require("../models/User");
const authService = require("../services/authService");
const logger = require("../../shared/utils/logger");
const { HTTP_STATUS } = require("../../shared/utils/constants");

/**
 * Authentication middleware to verify JWT token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json({ error: "Access token required" });
    }

    // Check if token is revoked
    const isRevoked = await authService.isTokenRevoked(token);
    if (isRevoked) {
      return res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json({ error: "Token has been revoked" });
    }

    // Verify token
    const decoded = jwtConfig.verify(token);

    // Get user from database
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json({ error: "User not found" });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    logger.error("Authentication error:", error);

    if (error.name === "JsonWebTokenError") {
      return res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json({ error: "Invalid token" });
    }

    if (error.name === "TokenExpiredError") {
      return res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json({ error: "Token expired" });
    }

    res
      .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
      .json({ error: "Authentication failed" });
  }
};

module.exports = { authenticateToken };
