const cors = require("cors");
const helmet = require("helmet");
const express = require("express");
const rateLimit = require("express-rate-limit");

/**
 * Apply security middleware to Express app
 * @param {Object} app - Express application instance
 */
const applySecurityMiddleware = (app) => {
  // Rate limiting
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS),
    message: { error: "Too many requests, please try again later" },
  });

  // Apply middleware
  app.use(
    helmet.contentSecurityPolicy({
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: [
          "'self'",
          "data:",
          "https://apollo-server-landing-page.cdn.apollographql.com",
        ],
        scriptSrc: [
          "'self'",
          "https://apollo-server-landing-page.cdn.apollographql.com",
        ],
        styleSrc: [
          "'self'",
          "https://apollo-server-landing-page.cdn.apollographql.com",
        ],
        connectSrc: [
          "'self'",
          "https://apollo-server-landing-page.cdn.apollographql.com",
        ],
      },
    })
  );
  app.use(cors());
  app.use(limiter);
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Serve static uploads
  app.use("/uploads", express.static("uploads"));
};

module.exports = applySecurityMiddleware;
