const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

/**
 * JWT configuration with RSA keys for asymmetric encryption
 */
class JWTConfig {
  constructor() {
    this.privateKey = fs.readFileSync(
      path.resolve(process.env.JWT_PRIVATE_KEY_PATH),
      "utf8"
    );
    this.publicKey = fs.readFileSync(
      path.resolve(process.env.JWT_PUBLIC_KEY_PATH),
      "utf8"
    );
    this.algorithm = "RS256";
  }

  /**
   * Sign JWT token with private key
   * @param {Object} payload - Token payload
   * @returns {string} Signed JWT token
   */
  sign(payload) {
    return jwt.sign(payload, this.privateKey, {
      algorithm: this.algorithm,
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
  }

  /**
   * Verify JWT token with public key
   * @param {string} token - JWT token to verify
   * @returns {Object} Decoded token payload
   */
  verify(token) {
    return jwt.verify(token, this.publicKey, { algorithm: this.algorithm });
  }
}

module.exports = new JWTConfig();
