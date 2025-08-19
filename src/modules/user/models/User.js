const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { VALIDATION_RULES } = require("../../shared/utils/constants");

/**
 * User Schema with password hashing middleware
 */
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: VALIDATION_RULES.PASSWORD_MIN_LENGTH,
    },
    profilePicture: {
      type: String,
      default: null,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: Date,
    resetPasswordOTP: {
      code: String,
      expires: Date,
      used: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Virtual for checking if account is locked
 */
userSchema.virtual("isLocked").get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

/**
 * Pre-save middleware to hash password
 */
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS));
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Method to compare password
 * @param {string} candidatePassword - Password to compare
 * @returns {Promise<boolean>} Password match result
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (this.isLocked) {
    throw new Error(
      "Account is temporarily locked due to too many failed login attempts"
    );
  }

  const isMatch = await bcrypt.compare(candidatePassword, this.password);

  if (!isMatch) {
    this.loginAttempts += 1;

    if (this.loginAttempts >= parseInt(process.env.MAX_LOGIN_ATTEMPTS)) {
      this.lockUntil = Date.now() + parseInt(process.env.LOCKOUT_TIME);
    }

    await this.save();
    return false;
  }

  // Reset login attempts on successful login
  if (this.loginAttempts > 0) {
    this.loginAttempts = 0;
    this.lockUntil = undefined;
    await this.save();
  }

  return true;
};

/**
 * Method to generate and save OTP for password reset
 * @returns {string} Generated OTP
 */
userSchema.methods.generatePasswordResetOTP = function () {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.resetPasswordOTP = {
    code: otp,
    expires: new Date(Date.now() + parseInt(process.env.OTP_EXPIRES_IN)),
    used: false,
  };
  return otp;
};

/**
 * Method to verify OTP for password reset
 * @param {string} otp - OTP to verify
 * @returns {boolean} OTP verification result
 */
userSchema.methods.verifyPasswordResetOTP = function (otp) {
  if (
    !this.resetPasswordOTP ||
    this.resetPasswordOTP.used ||
    this.resetPasswordOTP.expires < new Date() ||
    this.resetPasswordOTP.code !== otp
  ) {
    return false;
  }

  this.resetPasswordOTP.used = true;
  return true;
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.loginAttempts;
  delete user.lockUntil;
  delete user.resetPasswordOTP;
  return user;
};

module.exports = mongoose.model("User", userSchema);
