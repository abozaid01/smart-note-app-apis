const Joi = require("joi");
const { HTTP_STATUS } = require("../../shared/utils/constants");

/**
 * Note validation schemas
 */
const schemas = {
  createNote: Joi.object({
    title: Joi.string().max(200).required(),
    content: Joi.string().max(5000).required(),
    ownerId: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required(),
  }),

  noteId: Joi.object({
    id: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required(),
  }),

  noteFilters: Joi.object({
    userId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/),
    title: Joi.string().max(200),
    createdAfter: Joi.date().iso(),
    createdBefore: Joi.date().iso(),
    search: Joi.string().max(100),
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
  }),
};

/**
 * Validation middleware factory for notes
 * @param {string} schemaName - Name of the validation schema
 * @param {string} source - Source of data to validate (body, params, query)
 * @returns {Function} Express middleware function
 */
const validateNote = (schemaName, source = "body") => {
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

module.exports = { validateNote, schemas };
