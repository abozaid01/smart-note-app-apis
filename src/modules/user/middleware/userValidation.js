const Joi = require("joi");
const {
  HTTP_STATUS,
  VALIDATION_RULES,
} = require("../../shared/utils/constants");

/**
 * User validation schemas
 */
const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(VALIDATION_RULES.PASSWORD_MIN_LENGTH).required(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required(),
  }),

  resetPassword: Joi.object({
    email: Joi.string().email().required(),
    otp: Joi.string().length(VALIDATION_RULES.OTP_LENGTH).required(),
    newPassword: Joi.string()
      .min(VALIDATION_RULES.PASSWORD_MIN_LENGTH)
      .required(),
  }),
};

/**
 * Validation middleware factory
 * @param {string} schemaName - Name of the validation schema
 * @param {string} source - Source of data to validate (body, params, query)
 * @returns {Function} Express middleware function
 */
const validateUser = (schemaName, source = "body") => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
      return res
        .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({ error: "Validation schema not found" });
    }

    const { error, value } = schema.validate(req[source]);

    if (error) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        error: "Validation failed",
        details: error.details.map((detail) => detail.message),
      });
    }

    req[source] = value;
    next();
  };
};

module.exports = { validateUser, schemas };
